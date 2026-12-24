// ============================================================================
// BALLA RONGDHONU ELEVEN - AUTH CONTEXT
// ============================================================================

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  getAuthInstance,
  signInAdmin,
  signOutAdmin,
  onAuthStateChange,
  isCurrentUserAdmin,
  getFirestoreInstance,
  COLLECTIONS,
  createConverter,
} from '../services/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { UserRole, type UUID } from '../types';
import type { AdminUser } from '../types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AuthContextType {
  user: FirebaseUser | null;
  adminUser: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  role: UserRole;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  // Derive initial state from persisted auth (no synchronous setState in effect).
  const [user, setUser] = useState<FirebaseUser | null>(
    () => {
      try {
        return getAuthInstance().currentUser;
      } catch {
        return null;
      }
    },
  );
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    () => {
      try {
        return !getAuthInstance().currentUser;
      } catch {
        return true;
      }
    },
  );
  const [isAdmin, setIsAdmin] = useState(false);

  // Check custom claims or email — REMOVED frontend email comparison.
  // Authorization is server-controlled via Firebase Custom Claims only.
  const checkAdminStatus = async (firebaseUser: FirebaseUser): Promise<void> => {
    try {
      const admin = await isCurrentUserAdmin();
      setIsAdmin(admin);

      if (admin) {
        // Fetch admin profile from Firestore
        const db = getFirestoreInstance();
        const { doc, getDoc, collection } = await import('firebase/firestore');
        const usersCol = collection(db, COLLECTIONS.USERS);
        const docRef = doc(usersCol, firebaseUser.uid).withConverter(createConverter<AdminUser>());
        const snap = await getDoc(docRef);
        const adminData = snap.data() || null;

        if (adminData) {
          setAdminUser(adminData);
        } else {
          // Create minimal admin profile
          const newAdmin: AdminUser = {
            id: firebaseUser.uid as UUID,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Admin',
            photoURL: firebaseUser.photoURL || undefined,
            role: UserRole.ADMIN,
            lastLoginAt: Date.now(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
            createdBy: firebaseUser.uid as UUID,
            updatedBy: firebaseUser.uid as UUID,
          };
          setAdminUser(newAdmin);
        }
      }
    } catch (error) {
      console.error('Failed to check admin status:', error);
      setIsAdmin(false);
    }
  };

  // Initialize auth listener
  useEffect(() => {
    const auth = getAuthInstance();

    // Handle current user immediately (derived from fresh fetch)
    const unsubscribe = onAuthStateChanged(async (newUser) => {
      setUser(newUser);
      if (newUser) {
        await checkAdminStatus(newUser);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      await signInAdmin(email, password);
      // Auth state listener will handle the rest
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await signOutAdmin();
      setUser(null);
      setAdminUser(null);
      setIsAdmin(false);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    if (user) {
      await checkAdminStatus(user);
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    adminUser,
    isLoading,
    isAuthenticated: !!user,
    isAdmin,
    role: isAdmin ? UserRole.ADMIN : UserRole.SPECTATOR,
    login,
    logout,
    refreshAdminStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// ---------------------------------------------------------------------------
// Admin Guard Hook
// ---------------------------------------------------------------------------

export function useAdminGuard(): { isAdmin: boolean; isLoading: boolean } {
  const { isAdmin, isLoading } = useAuth();
  return { isAdmin, isLoading };
}
