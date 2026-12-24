// ============================================================================
// BALLA RONGDHONU ELEVEN - FIREBASE CONFIGURATION
// ============================================================================

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  type Auth,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import {
  getFirestore,
  type Firestore,
  connectFirestoreEmulator,
  enableIndexedDbPersistence,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

// ---------------------------------------------------------------------------
// Environment Configuration
// ---------------------------------------------------------------------------

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

function getFirebaseConfig(): FirebaseConfig {
  // In production, these come from environment variables
  // For development, you can use a .env file or hardcode for testing
  const config: FirebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };

  // Validate required config
  const requiredKeys: (keyof FirebaseConfig)[] = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];

  const missingKeys = requiredKeys.filter(key => !config[key]);
  if (missingKeys.length > 0 && import.meta.env.PROD) {
    console.error('Missing Firebase config keys:', missingKeys);
  }

  return config;
}

// ---------------------------------------------------------------------------
// Firebase App Initialization
// ---------------------------------------------------------------------------

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

export function initializeFirebase(): FirebaseApp {
  if (getApps().length > 0) {
    app = getApps()[0];
  } else {
    app = initializeApp(getFirebaseConfig());
  }

  // Initialize Auth
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(console.error);

  // Initialize Firestore
  db = getFirestore(app);

  // Enable offline persistence
  if (typeof window !== 'undefined') {
    enableIndexedDbPersistence(db).catch(err => {
      if (err.code === 'failed-precondition') {
        console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
      } else if (err.code === 'unimplemented') {
        console.warn('Current browser does not support offline persistence.');
      }
    });
  }

  // Initialize Storage
  storage = getStorage(app);

  // Connect to emulators in development
  if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    connectFirestoreEmulator(db, 'localhost', 8080);
    // connectAuthEmulator(auth, 'http://localhost:9099');
    // connectStorageEmulator(storage, 'localhost', 9199);
  }

  return app;
}

// ---------------------------------------------------------------------------
// Export initialized instances
// ---------------------------------------------------------------------------

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    return initializeFirebase();
  }
  return app;
}

export function getAuthInstance(): Auth {
  if (!auth) {
    initializeFirebase();
  }
  return auth;
}

export function getFirestoreInstance(): Firestore {
  if (!db) {
    initializeFirebase();
  }
  return db;
}

export function getStorageInstance(): FirebaseStorage {
  if (!storage) {
    initializeFirebase();
  }
  return storage;
}

// ---------------------------------------------------------------------------
// Auth Helpers
// ---------------------------------------------------------------------------

export async function signInAdmin(email: string, password: string): Promise<FirebaseUser> {
  const authInstance = getAuthInstance();
  const result = await signInWithEmailAndPassword(authInstance, email, password);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  const authInstance = getAuthInstance();
  await firebaseSignOut(authInstance);
}

export function onAuthStateChange(callback: (user: FirebaseUser | null) => void): () => void {
  const authInstance = getAuthInstance();
  return onAuthStateChanged(authInstance, callback);
}

export function getCurrentUser(): FirebaseUser | null {
  return getAuthInstance().currentUser;
}

// ---------------------------------------------------------------------------
// Admin Verification
// ---------------------------------------------------------------------------

export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = getCurrentUser();
  if (!user) return false;

  // Authorization is server-controlled via Firebase Custom Claims.
  // Admin privileges must be assigned with the Firebase Admin SDK
  // (see docs/ADMIN_SETUP.md). Never rely on frontend email comparisons.
  try {
    const idTokenResult = await user.getIdTokenResult();
    return idTokenResult.claims.admin === true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Collection References
// ---------------------------------------------------------------------------

export const COLLECTIONS = {
  USERS: 'users',
  TEAMS: 'teams',
  PLAYERS: 'players',
  TEAM_MEMBERSHIPS: 'teamMemberships',
  TOURNAMENTS: 'tournaments',
  SEASONS: 'seasons',
  GROUPS: 'groups',
  FIXTURES: 'fixtures',
  GROUNDS: 'grounds',
  MATCHES: 'matches',
  MATCH_EVENTS: 'matchEvents',
  MATCH_REQUESTS: 'matchRequests',
  AUDIT_LOGS: 'auditLogs',
  BACKUP_METADATA: 'backupMetadata',
  APP_SETTINGS: 'appSettings',
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

// ---------------------------------------------------------------------------
// Firestore Converters
// ---------------------------------------------------------------------------

import type { FirestoreDataConverter, DocumentData, QueryDocumentSnapshot, WithFieldValue } from 'firebase/firestore';

export function createConverter<T extends { id: string }>(): FirestoreDataConverter<T> {
  return {
    toFirestore(model: WithFieldValue<T>): DocumentData {
      const { id, ...data } = model;
      return data;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): T {
      return { id: snapshot.id, ...snapshot.data() } as T;
    },
  };
}

// Initialize on module load
if (typeof window !== 'undefined') {
  initializeFirebase();
}