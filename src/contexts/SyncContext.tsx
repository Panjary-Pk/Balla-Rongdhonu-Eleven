// ============================================================================
// BALLA RONGDHONU ELEVEN - SYNC CONTEXT
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { getSyncEngine, initializeSyncEngine } from '../services/syncEngine';
import { SyncStatus } from '../types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SyncContextType {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  syncStatus: SyncStatus;
  lastSyncAt: number | null;
  triggerSync: () => Promise<void>;
  forceSync: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function SyncProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(SyncStatus.PENDING);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const [engine, setEngine] = useState<ReturnType<typeof getSyncEngine> | null>(null);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const syncEngine = await initializeSyncEngine();
      if (!mounted) return;

      setEngine(syncEngine);

      // Subscribe to sync status
      const unsubscribe = syncEngine.subscribe((status: SyncStatus, count: number) => {
        setSyncStatus(status);
        setPendingCount(count);
        setIsSyncing(status === 'syncing');
        setIsOnline(syncEngine.isOnlineStatus());
      });

      // Initial count
      const count = await syncEngine.getPendingCount();
      setPendingCount(count);

      return unsubscribe;
    };

    let unsubscribe: (() => void) | null = null;
    init().then((unsub) => { unsubscribe = unsub ?? null; });

    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const triggerSync = useCallback(async () => {
    if (!engine) return;
    setIsSyncing(true);
    try {
      await engine.triggerSync();
      setLastSyncAt(Date.now());
    } finally {
      setIsSyncing(false);
    }
  }, [engine]);

  const forceSync = useCallback(async () => {
    if (!engine) return;
    setIsSyncing(true);
    try {
      await engine.forceSync();
      setLastSyncAt(Date.now());
    } finally {
      setIsSyncing(false);
    }
  }, [engine]);

  return (
    <SyncContext.Provider
      value={{
        isOnline,
        isSyncing,
        pendingCount,
        syncStatus,
        lastSyncAt,
        triggerSync,
        forceSync,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useSync(): SyncContextType {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync must be used within SyncProvider');
  }
  return context;
}