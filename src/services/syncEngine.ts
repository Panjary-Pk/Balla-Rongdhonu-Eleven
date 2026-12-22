// ============================================================================
// BALLA RONGDHONU ELEVEN - OFFLINE SYNC ENGINE
// ============================================================================

import {
  getFirestoreInstance,
  COLLECTIONS,
} from './firebase';
import { SyncStatus } from '../types';
import type { MatchEvent, Match, UUID } from '../types';
import {
  getPendingSyncEvents,
  getFailedSyncEvents,
  updateEventSyncStatus,
  incrementEventRetryCount,
  updateLastSyncTime,
  getOrCreateDeviceId,
  updateDeviceLease,
} from './indexedDB';
import { collection, doc, getDoc, writeBatch, runTransaction, setDoc, updateDoc } from 'firebase/firestore';

// ---------------------------------------------------------------------------
// Sync Configuration
// ---------------------------------------------------------------------------

const SYNC_BATCH_SIZE = 20;
const LEASE_DURATION_MS = 30000; // 30 seconds
const HEARTBEAT_INTERVAL_MS = 10000; // 10 seconds

// ---------------------------------------------------------------------------
// Sync Engine Class
// ---------------------------------------------------------------------------

export class SyncEngine {
  private isOnline = false;
  private isSyncing = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private deviceId: string = '';
  private currentMatchId: UUID | null = null;
  private listeners: Set<(status: SyncStatus, pendingCount: number) => void> = new Set();
  private abortController: AbortController | null = null;

  async initialize(): Promise<void> {
    this.deviceId = await getOrCreateDeviceId();
    this.isOnline = navigator.onLine;
    this.setupNetworkListeners();
    await this.startPeriodicSync();
    await this.startHeartbeat();
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.triggerSync();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyListeners();
    });
  }

  async startPeriodicSync(intervalMs = 30000): Promise<void> {
    if (this.syncInterval) clearInterval(this.syncInterval);
    this.syncInterval = setInterval(() => {
      if (this.isOnline && !this.isSyncing) {
        this.triggerSync();
      }
    }, intervalMs);
  }

  async startHeartbeat(): Promise<void> {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = setInterval(async () => {
      if (this.currentMatchId) {
        await this.sendHeartbeat();
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  private async sendHeartbeat(): Promise<void> {
    try {
      const leaseExpiresAt = Date.now() + LEASE_DURATION_MS;
      await updateDeviceLease(leaseExpiresAt);

      // Update lease in Firestore
      const db = getFirestoreInstance();
      const matchRef = doc(db, COLLECTIONS.MATCHES, this.currentMatchId!);
      await updateDoc(matchRef, {
        'deviceLock.lastHeartbeat': Date.now(),
        'deviceLock.leaseExpiresAt': leaseExpiresAt,
      });
    } catch (error) {
      console.warn('Heartbeat failed:', error);
    }
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  setCurrentMatch(matchId: UUID | null): void {
    this.currentMatchId = matchId;
  }

  getCurrentMatch(): UUID | null {
    return this.currentMatchId;
  }

  subscribe(listener: (status: SyncStatus, pendingCount: number) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.getPendingCount().then(count => {
      const status = this.isOnline ? SyncStatus.PENDING : SyncStatus.FAILED;
      this.listeners.forEach(listener => listener(status, count));
    });
  }

  async getPendingCount(): Promise<number> {
    const pending = await getPendingSyncEvents();
    const failed = await getFailedSyncEvents();
    return pending.length + failed.length;
  }

  async triggerSync(): Promise<SyncResult> {
    if (this.isSyncing || !this.isOnline) {
      return { synced: 0, failed: 0, conflicts: 0 };
    }

    this.isSyncing = true;
    this.abortController = new AbortController();
    this.notifyListeners();

    try {
      const result = await this.syncPendingEvents();
      await updateLastSyncTime();
      return result;
    } catch (error) {
      console.error('Sync failed:', error);
      return { synced: 0, failed: 0, conflicts: 0, error: String(error) };
    } finally {
      this.isSyncing = false;
      this.abortController = null;
      this.notifyListeners();
    }
  }

  async forceSync(): Promise<SyncResult> {
    return this.triggerSync();
  }

  cancelSync(): void {
    if (this.abortController) {
      this.abortController.abort();
    }
  }

  destroy(): void {
    if (this.syncInterval) clearInterval(this.syncInterval);
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.listeners.clear();
  }

  // -------------------------------------------------------------------------
  // Core Sync Logic
  // -------------------------------------------------------------------------

  private async syncPendingEvents(): Promise<SyncResult> {
    const pendingEvents = await getPendingSyncEvents(SYNC_BATCH_SIZE);
    const failedEvents = await getFailedSyncEvents(SYNC_BATCH_SIZE);

    const allEvents = [...pendingEvents, ...failedEvents];
    let synced = 0;
    let failed = 0;
    let conflicts = 0;

    for (const event of allEvents) {
      if (this.abortController?.signal.aborted) break;

      try {
        const success = await this.syncSingleEvent(event);
        if (success) {
          synced++;
        } else {
          failed++;
          await incrementEventRetryCount(event.eventId);
        }
      } catch (error) {
        failed++;
        await incrementEventRetryCount(event.eventId);
        console.error(`Failed to sync event ${event.eventId}:`, error);
      }
    }

    return { synced, failed, conflicts };
  }

  private async syncSingleEvent(event: MatchEvent): Promise<boolean> {
    const db = getFirestoreInstance();
    const batch = writeBatch(db);

    // Verify match exists and we have permission
    const matchRef = doc(db, COLLECTIONS.MATCHES, event.matchId);
    const matchSnap = await getDoc(matchRef);

    if (!matchSnap.exists()) {
      throw new Error(`Match ${event.matchId} not found`);
    }

    const matchData = matchSnap.data() as Match;

    // Check device lock
    if (matchData.deviceLock && matchData.deviceLock.deviceId !== this.deviceId) {
      const leaseExpires = matchData.deviceLock.leaseExpiresAt || 0;
      if (leaseExpires > Date.now()) {
        throw new Error('Another device holds the scoring lock');
      }
      // Lease expired, we can take over
    }

    // Check sequence number for idempotency
    const eventsRef = collection(matchRef, 'events');
    const eventRef = doc(eventsRef, event.eventId);
    const existingEvent = await getDoc(eventRef);
    if (existingEvent.exists()) {
      // Already synced - mark as synced locally
      await updateEventSyncStatus(event.eventId, SyncStatus.SYNCED, true);
      return true;
    }

    // Write event to Firestore
    batch.set(eventRef, {
      ...event,
      syncStatus: SyncStatus.SYNCED,
      serverAcknowledgedAt: Date.now(),
    });

    // Update match document with latest state
    batch.update(matchRef, {
      updatedAt: Date.now(),
      isSynced: true,
      lastSyncedAt: Date.now(),
      'deviceLock.lastHeartbeat': Date.now(),
    });

    await batch.commit();
    await updateEventSyncStatus(event.eventId, SyncStatus.SYNCED, true);

    return true;
  }

  // -------------------------------------------------------------------------
  // Conflict Resolution
  // -------------------------------------------------------------------------

  async resolveConflict(
    eventId: UUID,
    resolution: 'local' | 'server' | 'merge',
    mergedEvent?: MatchEvent
  ): Promise<void> {
    const event = await this.getLocalEvent(eventId);
    if (!event) throw new Error('Event not found');

    if (resolution === 'server') {
      // Fetch server version and overwrite local
      await this.fetchAndOverwrite(event);
    } else if (resolution === 'merge' && mergedEvent) {
      // Apply merged version
      await updateEventSyncStatus(eventId, SyncStatus.SYNCED, true);
    } else {
      // Local wins - force push
      await this.forcePushEvent(event);
    }
  }

  private async getLocalEvent(eventId: UUID): Promise<MatchEvent | null> {
    const { getById } = await import('./indexedDB');
    const event = await getById<MatchEvent>('matchEvents', eventId);
    return event ?? null;
  }

  private async fetchAndOverwrite(localEvent: MatchEvent): Promise<void> {
    const db = getFirestoreInstance();
    const eventRef = doc(db, COLLECTIONS.MATCHES, localEvent.matchId, 'events', localEvent.eventId);

    const snap = await getDoc(eventRef);
    if (snap.exists()) {
      const serverEvent = snap.data() as MatchEvent;
      // Update local with server version
      const { put } = await import('./indexedDB');
      await put('matchEvents', { ...serverEvent, syncStatus: SyncStatus.SYNCED });
    }
  }

  private async forcePushEvent(event: MatchEvent): Promise<void> {
    const db = getFirestoreInstance();
    const eventRef = doc(db, COLLECTIONS.MATCHES, event.matchId, 'events', event.eventId);

    await setDoc(eventRef, {
      ...event,
      syncStatus: SyncStatus.SYNCED,
      serverAcknowledgedAt: Date.now(),
      conflictResolved: true,
      resolvedAt: Date.now(),
      resolvedBy: this.deviceId,
    });

    await updateEventSyncStatus(event.eventId, SyncStatus.SYNCED, true);
  }

  // -------------------------------------------------------------------------
  // Match Lock Management
  // -------------------------------------------------------------------------

  async acquireMatchLock(matchId: UUID): Promise<boolean> {
    const db = getFirestoreInstance();
    const matchRef = doc(db, COLLECTIONS.MATCHES, matchId);

    try {
      await runTransaction(db, async (transaction) => {
        const matchDoc = await transaction.get(matchRef);
        if (!matchDoc.exists()) throw new Error('Match not found');

        const matchData = matchDoc.data() as Match;
        const now = Date.now();

        // Check existing lock
        if (matchData.deviceLock) {
          if (matchData.deviceLock.deviceId === this.deviceId) {
            // We already have the lock, extend it
            transaction.update(matchRef, {
              'deviceLock.leaseExpiresAt': now + LEASE_DURATION_MS,
              'deviceLock.lastHeartbeat': now,
            });
            return;
          }

          if (matchData.deviceLock.leaseExpiresAt > now) {
            throw new Error('Match is locked by another device');
          }
        }

        // Acquire lock
        transaction.update(matchRef, {
          deviceLock: {
            deviceId: this.deviceId,
            acquiredAt: now,
            leaseExpiresAt: now + LEASE_DURATION_MS,
            lastHeartbeat: now,
          },
        });
      });

      this.currentMatchId = matchId;
      await updateDeviceLease(Date.now() + LEASE_DURATION_MS);
      return true;
    } catch (error) {
      console.error('Failed to acquire lock:', error);
      return false;
    }
  }

  async releaseMatchLock(matchId: UUID): Promise<void> {
    if (this.currentMatchId !== matchId) return;

    const db = getFirestoreInstance();
    const matchRef = doc(db, COLLECTIONS.MATCHES, matchId);

    try {
      await updateDoc(matchRef, {
        deviceLock: {
          deviceId: this.deviceId,
          releasedAt: Date.now(),
          leaseExpiresAt: 0,
        },
      });
    } catch (error) {
      console.warn('Failed to release lock:', error);
    } finally {
      this.currentMatchId = null;
      await updateDeviceLease(0);
    }
  }

  async extendLock(matchId: UUID): Promise<void> {
    const db = getFirestoreInstance();
    const matchRef = doc(db, COLLECTIONS.MATCHES, matchId);
    const now = Date.now();

    try {
      await updateDoc(matchRef, {
        'deviceLock.leaseExpiresAt': now + LEASE_DURATION_MS,
        'deviceLock.lastHeartbeat': now,
      });
      await updateDeviceLease(now + LEASE_DURATION_MS);
    } catch (error) {
      console.warn('Failed to extend lock:', error);
    }
  }

  // -------------------------------------------------------------------------
  // Recovery
  // -------------------------------------------------------------------------

  async recoverFromCrash(): Promise<void> {
    // On app restart, check for unsynced events
    const pendingCount = await this.getPendingCount();
    if (pendingCount > 0) {
      console.log(`Recovering ${pendingCount} unsynced events`);
      await this.triggerSync();
    }
  }

  // -------------------------------------------------------------------------
  // Utility
  // -------------------------------------------------------------------------

  isOnlineStatus(): boolean {
    return this.isOnline;
  }

  isSyncingStatus(): boolean {
    return this.isSyncing;
  }
}

export interface SyncResult {
  synced: number;
  failed: number;
  conflicts: number;
  error?: string;
}

// ---------------------------------------------------------------------------
// Singleton Instance
// ---------------------------------------------------------------------------

let syncEngineInstance: SyncEngine | null = null;

export function getSyncEngine(): SyncEngine {
  if (!syncEngineInstance) {
    syncEngineInstance = new SyncEngine();
  }
  return syncEngineInstance;
}

export async function initializeSyncEngine(): Promise<SyncEngine> {
  const engine = getSyncEngine();
  await engine.initialize();
  return engine;
}