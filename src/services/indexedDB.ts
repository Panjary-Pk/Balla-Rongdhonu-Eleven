// ============================================================================
// BALLA RONGDHONU ELEVEN - INDEXEDDB OFFLINE STORAGE
// ============================================================================

import type { UUID, MatchEvent, Match, Team, Player, Tournament, Season, Ground, Fixture, MatchRequest, BackupMetadata, AppSettings, SyncStatus } from '../types';

// ---------------------------------------------------------------------------
// Database Configuration
// ---------------------------------------------------------------------------

const DB_NAME = 'BRE_Cricket_DB';
const DB_VERSION = 1;

interface DBStores {
  matches: Match;
  matchEvents: MatchEvent;
  teams: Team;
  players: Player;
  tournaments: Tournament;
  seasons: Season;
  grounds: Ground;
  fixtures: Fixture;
  matchRequests: MatchRequest;
  backupMetadata: BackupMetadata;
  appSettings: AppSettings;
  pendingSync: MatchEvent;
  deviceInfo: DeviceInfo;
}

interface DeviceInfo {
  id: string;
  deviceId: string;
  lastSyncAt: number;
  leaseExpiresAt?: number;
  isPrimary: boolean;
}

// ---------------------------------------------------------------------------
// Database Connection
// ---------------------------------------------------------------------------

let dbInstance: IDBDatabase | null = null;
let initPromise: Promise<IDBDatabase> | null = null;

export function getDB(): Promise<IDBDatabase> {
  if (dbInstance) return Promise.resolve(dbInstance);
  if (initPromise) return initPromise;

  initPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      initPromise = null;
      reject(new Error('Failed to open IndexedDB: ' + request.error?.message));
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Matches store
      if (!database.objectStoreNames.contains('matches')) {
        const matchStore = database.createObjectStore('matches', { keyPath: 'matchId' });
        matchStore.createIndex('status', 'status', { unique: false });
        matchStore.createIndex('seasonId', 'seasonId', { unique: false });
        matchStore.createIndex('tournamentId', 'tournamentId', { unique: false });
        matchStore.createIndex('matchDate', 'matchDate', { unique: false });
        matchStore.createIndex('isSynced', 'isSynced', { unique: false });
      }

      // Match Events store (for offline sync)
      if (!database.objectStoreNames.contains('matchEvents')) {
        const eventStore = database.createObjectStore('matchEvents', { keyPath: 'eventId' });
        eventStore.createIndex('matchId', 'matchId', { unique: false });
        eventStore.createIndex('sequenceNumber', 'sequenceNumber', { unique: false });
        eventStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        eventStore.createIndex('matchId_seq', ['matchId', 'sequenceNumber'], { unique: true });
        eventStore.createIndex('deviceId', 'deviceId', { unique: false });
      }

      // Teams store
      if (!database.objectStoreNames.contains('teams')) {
        const teamStore = database.createObjectStore('teams', { keyPath: 'teamId' });
        teamStore.createIndex('isArchived', 'isArchived', { unique: false });
      }

      // Players store
      if (!database.objectStoreNames.contains('players')) {
        const playerStore = database.createObjectStore('players', { keyPath: 'playerId' });
        playerStore.createIndex('status', 'status', { unique: false });
        playerStore.createIndex('fullName', 'fullName', { unique: false });
      }

      // Tournaments store
      if (!database.objectStoreNames.contains('tournaments')) {
        const tourneyStore = database.createObjectStore('tournaments', { keyPath: 'tournamentId' });
        tourneyStore.createIndex('seasonId', 'seasonId', { unique: false });
        tourneyStore.createIndex('status', 'status', { unique: false });
      }

      // Seasons store
      if (!database.objectStoreNames.contains('seasons')) {
        const seasonStore = database.createObjectStore('seasons', { keyPath: 'seasonId' });
        seasonStore.createIndex('year', 'year', { unique: true });
        seasonStore.createIndex('isArchived', 'isArchived', { unique: false });
      }

      // Grounds store
      if (!database.objectStoreNames.contains('grounds')) {
        database.createObjectStore('grounds', { keyPath: 'groundId' });
      }

      // Fixtures store
      if (!database.objectStoreNames.contains('fixtures')) {
        const fixtureStore = database.createObjectStore('fixtures', { keyPath: 'fixtureId' });
        fixtureStore.createIndex('tournamentId', 'tournamentId', { unique: false });
        fixtureStore.createIndex('seasonId', 'seasonId', { unique: false });
        fixtureStore.createIndex('scheduledDate', 'scheduledDate', { unique: false });
        fixtureStore.createIndex('status', 'status', { unique: false });
      }

      // Match Requests store
      if (!database.objectStoreNames.contains('matchRequests')) {
        const requestStore = database.createObjectStore('matchRequests', { keyPath: 'requestId' });
        requestStore.createIndex('status', 'status', { unique: false });
        requestStore.createIndex('proposedDate', 'proposedDate', { unique: false });
      }

      // Backup Metadata store
      if (!database.objectStoreNames.contains('backupMetadata')) {
        const backupStore = database.createObjectStore('backupMetadata', { keyPath: 'backupId' });
        backupStore.createIndex('status', 'status', { unique: false });
        backupStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // App Settings store
      if (!database.objectStoreNames.contains('appSettings')) {
        database.createObjectStore('appSettings', { keyPath: 'settingsId' });
      }

      // Pending Sync store (for events that need to be synced)
      if (!database.objectStoreNames.contains('pendingSync')) {
        const syncStore = database.createObjectStore('pendingSync', { keyPath: 'eventId' });
        syncStore.createIndex('matchId', 'matchId', { unique: false });
        syncStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        syncStore.createIndex('retryCount', 'retryCount', { unique: false });
      }

      // Device Info store
      if (!database.objectStoreNames.contains('deviceInfo')) {
        database.createObjectStore('deviceInfo', { keyPath: 'id' });
      }
    };
  });

  return initPromise;
}

// ---------------------------------------------------------------------------
// Generic CRUD Operations
// ---------------------------------------------------------------------------

export async function getAll<T>(storeName: keyof DBStores): Promise<T[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getById<T>(storeName: keyof DBStores, id: UUID): Promise<T | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function put<T extends { [K in keyof T]: T[K] }>(storeName: keyof DBStores, item: T): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteItem(storeName: keyof DBStores, id: UUID): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearStore(storeName: keyof DBStores): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// ---------------------------------------------------------------------------
// Indexed Queries
// ---------------------------------------------------------------------------

export async function queryByIndex<T>(
  storeName: keyof DBStores,
  indexName: string,
  value: IDBValidKey | IDBKeyRange
): Promise<T[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function queryByCompositeIndex<T>(
  storeName: keyof DBStores,
  indexName: string,
  value: [IDBValidKey, IDBValidKey] | IDBKeyRange
): Promise<T[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ---------------------------------------------------------------------------
// Match-Specific Operations
// ---------------------------------------------------------------------------

export async function getMatch(matchId: UUID): Promise<Match | undefined> {
  return getById<Match>('matches', matchId);
}

export async function saveMatch(match: Match): Promise<void> {
  await put('matches', match);
}

export async function getMatchesBySeason(seasonId: UUID): Promise<Match[]> {
  return queryByIndex<Match>('matches', 'seasonId', seasonId);
}

export async function getMatchesByTournament(tournamentId: UUID): Promise<Match[]> {
  return queryByIndex<Match>('matches', 'tournamentId', tournamentId);
}

export async function getMatchesByStatus(status: Match['status']): Promise<Match[]> {
  return queryByIndex<Match>('matches', 'status', status);
}

export async function getUnsyncedMatches(): Promise<Match[]> {
  return queryByIndex<Match>('matches', 'isSynced', IDBKeyRange.only(false));
}

export async function getLiveMatches(): Promise<Match[]> {
  return queryByIndex<Match>('matches', 'status', 'live');
}

// ---------------------------------------------------------------------------
// Match Event Operations (Offline Sync)
// ---------------------------------------------------------------------------

export async function saveMatchEvent(event: MatchEvent): Promise<void> {
  await put('matchEvents', event);
  // Also add to pending sync if not synced
  if (event.syncStatus !== 'synced') {
    await put('pendingSync', event);
  }
}

export async function getMatchEvents(matchId: UUID): Promise<MatchEvent[]> {
  return queryByIndex<MatchEvent>('matchEvents', 'matchId', matchId);
}

export async function getMatchEventsSince(matchId: UUID, sequenceNumber: number): Promise<MatchEvent[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('matchEvents', 'readonly');
    const store = transaction.objectStore('matchEvents');
    const index = store.index('matchId_seq');
    const range = IDBKeyRange.lowerBound([matchId, sequenceNumber + 1]);
    const request = index.getAll(range);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getPendingSyncEvents(limit = 100): Promise<MatchEvent[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingSync', 'readonly');
    const store = transaction.objectStore('pendingSync');
    const index = store.index('syncStatus');
    const range = IDBKeyRange.only('pending');
    const request = index.getAll(range, limit);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getFailedSyncEvents(limit = 50): Promise<MatchEvent[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('pendingSync', 'readonly');
    const store = transaction.objectStore('pendingSync');
    const index = store.index('syncStatus');
    const range = IDBKeyRange.only('failed');
    const request = index.getAll(range, limit);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function updateEventSyncStatus(eventId: UUID, status: SyncStatus, serverAck?: boolean): Promise<void> {
  const event = await getById<MatchEvent>('matchEvents', eventId);
  if (event) {
    event.syncStatus = status;
    if (serverAck) {
      event.serverAcknowledgedAt = Date.now();
    }
    await put('matchEvents', event);

    if (status === 'synced') {
      await deleteItem('pendingSync', eventId);
    } else {
      await put('pendingSync', event);
    }
  }
}

export async function incrementEventRetryCount(eventId: UUID): Promise<void> {
  const event = await getById<MatchEvent>('matchEvents', eventId);
  if (event) {
    event.retryCount += 1;
    event.lastSyncAttempt = Date.now();
    await put('matchEvents', event);
    await put('pendingSync', event);
  }
}

export async function getLastEventSequence(matchId: UUID): Promise<number> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('matchEvents', 'readonly');
    const store = transaction.objectStore('matchEvents');
    const index = store.index('matchId_seq');
    const range = IDBKeyRange.upperBound([matchId, Infinity]);
    const request = index.openCursor(range, 'prev');
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        resolve(cursor.value.sequenceNumber);
      } else {
        resolve(0);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

// ---------------------------------------------------------------------------
// Team Operations
// ---------------------------------------------------------------------------

export async function getAllTeams(): Promise<Team[]> {
  return getAll<Team>('teams');
}

export async function getTeam(teamId: UUID): Promise<Team | undefined> {
  return getById<Team>('teams', teamId);
}

export async function saveTeam(team: Team): Promise<void> {
  await put('teams', team);
}

export async function getActiveTeams(): Promise<Team[]> {
  const teams = await getAllTeams();
  return teams.filter(t => !t.isArchived);
}

export async function getArchivedTeams(): Promise<Team[]> {
  return queryByIndex<Team>('teams', 'isArchived', IDBKeyRange.only(true));
}

// ---------------------------------------------------------------------------
// Player Operations
// ---------------------------------------------------------------------------

export async function getAllPlayers(): Promise<Player[]> {
  return getAll<Player>('players');
}

export async function getPlayer(playerId: UUID): Promise<Player | undefined> {
  return getById<Player>('players', playerId);
}

export async function savePlayer(player: Player): Promise<void> {
  await put('players', player);
}

export async function getPlayersByStatus(status: Player['status']): Promise<Player[]> {
  return queryByIndex<Player>('players', 'status', status);
}

export async function searchPlayersByName(name: string): Promise<Player[]> {
  const allPlayers = await getAllPlayers();
  const searchLower = name.toLowerCase();
  return allPlayers.filter(p => p.fullName.toLowerCase().includes(searchLower));
}

// ---------------------------------------------------------------------------
// Tournament Operations
// ---------------------------------------------------------------------------

export async function getAllTournaments(): Promise<Tournament[]> {
  return getAll<Tournament>('tournaments');
}

export async function getTournament(tournamentId: UUID): Promise<Tournament | undefined> {
  return getById<Tournament>('tournaments', tournamentId);
}

export async function saveTournament(tournament: Tournament): Promise<void> {
  await put('tournaments', tournament);
}

export async function getTournamentsBySeason(seasonId: UUID): Promise<Tournament[]> {
  return queryByIndex<Tournament>('tournaments', 'seasonId', seasonId);
}

export async function getTournamentsByStatus(status: Tournament['status']): Promise<Tournament[]> {
  return queryByIndex<Tournament>('tournaments', 'status', status);
}

// ---------------------------------------------------------------------------
// Season Operations
// ---------------------------------------------------------------------------

export async function getAllSeasons(): Promise<Season[]> {
  return getAll<Season>('seasons');
}

export async function getSeason(seasonId: UUID): Promise<Season | undefined> {
  return getById<Season>('seasons', seasonId);
}

export async function saveSeason(season: Season): Promise<void> {
  await put('seasons', season);
}

export async function getSeasonByYear(year: number): Promise<Season | undefined> {
  const seasons = await queryByIndex<Season>('seasons', 'year', year);
  return seasons[0];
}

export async function getActiveSeasons(): Promise<Season[]> {
  return queryByIndex<Season>('seasons', 'isArchived', IDBKeyRange.only(false));
}

// ---------------------------------------------------------------------------
// Ground Operations
// ---------------------------------------------------------------------------

export async function getAllGrounds(): Promise<Ground[]> {
  return getAll<Ground>('grounds');
}

export async function getGround(groundId: UUID): Promise<Ground | undefined> {
  return getById<Ground>('grounds', groundId);
}

export async function saveGround(ground: Ground): Promise<void> {
  await put('grounds', ground);
}

// ---------------------------------------------------------------------------
// Fixture Operations
// ---------------------------------------------------------------------------

export async function getAllFixtures(): Promise<Fixture[]> {
  return getAll<Fixture>('fixtures');
}

export async function getFixture(fixtureId: UUID): Promise<Fixture | undefined> {
  return getById<Fixture>('fixtures', fixtureId);
}

export async function saveFixture(fixture: Fixture): Promise<void> {
  await put('fixtures', fixture);
}

export async function getFixturesByTournament(tournamentId: UUID): Promise<Fixture[]> {
  return queryByIndex<Fixture>('fixtures', 'tournamentId', tournamentId);
}

export async function getFixturesBySeason(seasonId: UUID): Promise<Fixture[]> {
  return queryByIndex<Fixture>('fixtures', 'seasonId', seasonId);
}

export async function getUpcomingFixtures(fromDate = Date.now()): Promise<Fixture[]> {
  const allFixtures = await getAllFixtures();
  return allFixtures
    .filter(f => f.scheduledDate >= fromDate && f.status === 'scheduled')
    .sort((a, b) => a.scheduledDate - b.scheduledDate);
}

// ---------------------------------------------------------------------------
// Match Request Operations
// ---------------------------------------------------------------------------

export async function getAllMatchRequests(): Promise<MatchRequest[]> {
  return getAll<MatchRequest>('matchRequests');
}

export async function getMatchRequest(requestId: UUID): Promise<MatchRequest | undefined> {
  return getById<MatchRequest>('matchRequests', requestId);
}

export async function saveMatchRequest(request: MatchRequest): Promise<void> {
  await put('matchRequests', request);
}

export async function getPendingMatchRequests(): Promise<MatchRequest[]> {
  return queryByIndex<MatchRequest>('matchRequests', 'status', 'pending');
}

// ---------------------------------------------------------------------------
// Backup Metadata Operations
// ---------------------------------------------------------------------------

export async function getAllBackupMetadata(): Promise<BackupMetadata[]> {
  return getAll<BackupMetadata>('backupMetadata');
}

export async function saveBackupMetadata(metadata: BackupMetadata): Promise<void> {
  await put('backupMetadata', metadata);
}

// ---------------------------------------------------------------------------
// App Settings Operations
// ---------------------------------------------------------------------------

export async function getAppSettings(): Promise<AppSettings | undefined> {
  const all = await getAll<AppSettings>('appSettings');
  return all[0];
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  await put('appSettings', settings);
}

// ---------------------------------------------------------------------------
// Device Info Operations
// ---------------------------------------------------------------------------

export async function getDeviceInfo(): Promise<DeviceInfo | undefined> {
  const all = await getAll<DeviceInfo>('deviceInfo');
  return all[0];
}

export async function saveDeviceInfo(info: DeviceInfo): Promise<void> {
  await put('deviceInfo', info);
}

export async function getOrCreateDeviceId(): Promise<string> {
  let info = await getDeviceInfo();
  if (!info) {
    const deviceId = `device-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    info = {
      id: 'primary',
      deviceId,
      lastSyncAt: 0,
      isPrimary: true,
    };
    await saveDeviceInfo(info);
    return deviceId;
  }
  return info.deviceId;
}

export async function updateDeviceLease(leaseExpiresAt: number): Promise<void> {
  const info = await getDeviceInfo();
  if (info) {
    info.leaseExpiresAt = leaseExpiresAt;
    await saveDeviceInfo(info);
  }
}

export async function updateLastSyncTime(): Promise<void> {
  const info = await getDeviceInfo();
  if (info) {
    info.lastSyncAt = Date.now();
    await saveDeviceInfo(info);
  }
}

// ---------------------------------------------------------------------------
// Database Maintenance
// ---------------------------------------------------------------------------

export async function clearAllData(): Promise<void> {
  const stores: (keyof DBStores)[] = [
    'matches',
    'matchEvents',
    'teams',
    'players',
    'tournaments',
    'seasons',
    'grounds',
    'fixtures',
    'matchRequests',
    'backupMetadata',
    'appSettings',
    'pendingSync',
  ];

  for (const store of stores) {
    await clearStore(store);
  }
}

export async function getDatabaseStats(): Promise<Record<string, number>> {
  const stores: (keyof DBStores)[] = [
    'matches',
    'matchEvents',
    'teams',
    'players',
    'tournaments',
    'seasons',
    'grounds',
    'fixtures',
    'matchRequests',
    'backupMetadata',
    'pendingSync',
  ];

  const stats: Record<string, number> = {};
  for (const store of stores) {
    const items = await getAll(store);
    stats[store] = items.length;
  }
  return stats;
}

export async function exportDatabase(): Promise<Record<string, unknown[]>> {
  const stores: (keyof DBStores)[] = [
    'matches',
    'matchEvents',
    'teams',
    'players',
    'tournaments',
    'seasons',
    'grounds',
    'fixtures',
    'matchRequests',
    'backupMetadata',
    'appSettings',
  ];

  const data: Record<string, unknown[]> = {};
  for (const store of stores) {
    data[store] = await getAll(store);
  }
  return data;
}

export async function importDatabase(data: Record<string, unknown[]>): Promise<void> {
  for (const [storeName, items] of Object.entries(data)) {
    if (items.length > 0) {
      await clearStore(storeName as keyof DBStores);
      for (const item of items) {
        await put(storeName as keyof DBStores, item as never);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Cleanup
// ---------------------------------------------------------------------------

export function closeDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    initPromise = null;
  }
}