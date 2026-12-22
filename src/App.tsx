// ============================================================================
// BALLA RONGDHONU ELEVEN - MAIN APP
// ============================================================================

import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { SyncProvider, useSync } from './contexts/SyncContext';
import { Toaster } from './components/ui/Toaster';
import { useWakeLock } from './hooks/useWakeLock';
import './index.css';

// ---------------------------------------------------------------------------
// Lazy-loaded Pages (Code Splitting)
// ---------------------------------------------------------------------------

// Public Pages
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const LiveMatchesPage = lazy(() => import('./pages/LiveMatchesPage').then(m => ({ default: m.LiveMatchesPage })));
const MatchDetailPage = lazy(() => import('./pages/MatchDetailPage').then(m => ({ default: m.MatchDetailPage })));
const FixturesPage = lazy(() => import('./pages/FixturesPage').then(m => ({ default: m.FixturesPage })));
const PointsTablePage = lazy(() => import('./pages/PointsTablePage').then(m => ({ default: m.PointsTablePage })));
const TournamentsPage = lazy(() => import('./pages/TournamentsPage').then(m => ({ default: m.TournamentsPage })));
const TeamsPage = lazy(() => import('./pages/TeamsPage').then(m => ({ default: m.TeamsPage })));
const PlayersPage = lazy(() => import('./pages/PlayersPage').then(m => ({ default: m.PlayersPage })));
const RecordsPage = lazy(() => import('./pages/RecordsPage').then(m => ({ default: m.RecordsPage })));
const GroundsPage = lazy(() => import('./pages/GroundsPage').then(m => ({ default: m.GroundsPage })));
const MatchRequestPage = lazy(() => import('./pages/MatchRequestPage').then(m => ({ default: m.MatchRequestPage })));

// Admin Pages
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminScoring = lazy(() => import('./pages/admin/AdminScoring').then(m => ({ default: m.AdminScoring })));
const AdminTeams = lazy(() => import('./pages/admin/AdminTeams').then(m => ({ default: m.AdminTeams })));
const AdminPlayers = lazy(() => import('./pages/admin/AdminPlayers').then(m => ({ default: m.AdminPlayers })));
const AdminTournaments = lazy(() => import('./pages/admin/AdminTournaments').then(m => ({ default: m.AdminTournaments })));
const AdminSeasons = lazy(() => import('./pages/admin/AdminSeasons').then(m => ({ default: m.AdminSeasons })));
const AdminFixtures = lazy(() => import('./pages/admin/AdminFixtures').then(m => ({ default: m.AdminFixtures })));
const AdminGrounds = lazy(() => import('./pages/admin/AdminGrounds').then(m => ({ default: m.AdminGrounds })));
const AdminMatchRequests = lazy(() => import('./pages/admin/AdminMatchRequests').then(m => ({ default: m.AdminMatchRequests })));
const AdminMatchHistory = lazy(() => import('./pages/admin/AdminMatchHistory').then(m => ({ default: m.AdminMatchHistory })));
const AdminRecords = lazy(() => import('./pages/admin/AdminRecords').then(m => ({ default: m.AdminRecords })));
const AdminMedia = lazy(() => import('./pages/admin/AdminMedia').then(m => ({ default: m.AdminMedia })));
const AdminBackup = lazy(() => import('./pages/admin/AdminBackup').then(m => ({ default: m.AdminBackup })));
const AdminAuditLog = lazy(() => import('./pages/admin/AdminAuditLog').then(m => ({ default: m.AdminAuditLog })));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings').then(m => ({ default: m.AdminSettings })));

// Auth Pages
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));

// ---------------------------------------------------------------------------
// Loading Fallback
// ---------------------------------------------------------------------------

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-sky border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary">Loading Balla Rongdhonu Eleven...</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Route Guards
// ---------------------------------------------------------------------------

function PublicRoute({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// Main App Content
// ---------------------------------------------------------------------------

function AppContent() {
  const { theme } = useTheme();
  const { isOnline, pendingCount } = useSync();
  const { requestWakeLock } = useWakeLock();

  // Request wake lock when app becomes visible (for scoring)
  useEffect(() => {
    if (document.visibilityState === 'visible') {
      requestWakeLock();
    }
  }, [requestWakeLock]);

  // Show online/offline indicator
  const showOfflineIndicator = !isOnline || pendingCount > 0;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? '' : 'light'}`}>
      {/* Offline/Sync Indicator */}
      {showOfflineIndicator && (
        <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-2 pointer-events-none">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium shadow-lg ${
            !isOnline
              ? 'bg-brand-red/90 text-white'
              : 'bg-brand-amber/90 text-bg-primary'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            <span>
              {!isOnline ? 'Offline' : `${pendingCount} pending sync`}
            </span>
          </div>
        </div>
      )}

      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
            <Route path="/live" element={<PublicRoute><LiveMatchesPage /></PublicRoute>} />
            <Route path="/match/:matchId" element={<PublicRoute><MatchDetailPage /></PublicRoute>} />
            <Route path="/fixtures" element={<PublicRoute><FixturesPage /></PublicRoute>} />
            <Route path="/points-table" element={<PublicRoute><PointsTablePage /></PublicRoute>} />
            <Route path="/tournaments" element={<PublicRoute><TournamentsPage /></PublicRoute>} />
            <Route path="/tournaments/:tournamentId" element={<PublicRoute><TournamentsPage /></PublicRoute>} />
            <Route path="/teams" element={<PublicRoute><TeamsPage /></PublicRoute>} />
            <Route path="/teams/:teamId" element={<PublicRoute><TeamsPage /></PublicRoute>} />
            <Route path="/players" element={<PublicRoute><PlayersPage /></PublicRoute>} />
            <Route path="/players/:playerId" element={<PublicRoute><PlayersPage /></PublicRoute>} />
            <Route path="/records" element={<PublicRoute><RecordsPage /></PublicRoute>} />
            <Route path="/grounds" element={<PublicRoute><GroundsPage /></PublicRoute>} />
            <Route path="/match-request" element={<PublicRoute><MatchRequestPage /></PublicRoute>} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="scoring" element={<AdminScoring />} />
              <Route path="teams" element={<AdminTeams />} />
              <Route path="players" element={<AdminPlayers />} />
              <Route path="tournaments" element={<AdminTournaments />} />
              <Route path="seasons" element={<AdminSeasons />} />
              <Route path="fixtures" element={<AdminFixtures />} />
              <Route path="grounds" element={<AdminGrounds />} />
              <Route path="match-requests" element={<AdminMatchRequests />} />
              <Route path="match-history" element={<AdminMatchHistory />} />
              <Route path="records" element={<AdminRecords />} />
              <Route path="media" element={<AdminMedia />} />
              <Route path="backup" element={<AdminBackup />} />
              <Route path="audit-log" element={<AdminAuditLog />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      <Toaster />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root App with Providers
// ---------------------------------------------------------------------------

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SyncProvider>
          <AppContent />
        </SyncProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}