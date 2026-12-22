// ============================================================================
// BALLA RONGDHONU ELEVEN - NAVIGATION COMPONENTS
// ============================================================================

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn';
import {
  Home,
  Zap,
  Calendar,
  Trophy,
  Table,
  Users,
  User,
  Award,
  MapPin,
  MessageSquare,
  LayoutDashboard,
  Edit,
  Settings,
  Database,
  History,
  ClipboardList,
  Camera,
  FileText,
  Shield,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

// ---------------------------------------------------------------------------
// Spectator Navigation (Bottom Tab Bar)
// ---------------------------------------------------------------------------

const spectatorNavItems = [
  { path: '/', label: 'Home', icon: Home, shortLabel: 'Home' },
  { path: '/live', label: 'Live', icon: Zap, shortLabel: 'Live' },
  { path: '/fixtures', label: 'Fixtures', icon: Calendar, shortLabel: 'Fixtures' },
  { path: '/points-table', label: 'Points', icon: Table, shortLabel: 'Points' },
  { path: '/more', label: 'More', icon: Menu, shortLabel: 'More' },
];

export function SpectatorNavigation() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-bg-card border-t border-border-primary safe-area-inset-bottom"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="grid grid-cols-5">
        {spectatorNavItems.map(item => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'nav-item',
                isActive && 'nav-item-active'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-medium">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// More Menu (Spectator)
// ---------------------------------------------------------------------------

const moreMenuItems = [
  { path: '/tournaments', label: 'Tournaments', icon: Trophy },
  { path: '/teams', label: 'Teams', icon: Users },
  { path: '/players', label: 'Players', icon: User },
  { path: '/records', label: 'Records', icon: Award },
  { path: '/grounds', label: 'Grounds', icon: MapPin },
  { path: '/match-request', label: 'Request Match', icon: MessageSquare },
];

export function SpectatorMoreMenu({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
      <div className="absolute bottom-0 left-0 right-0 bg-bg-card rounded-t-2xl border-t border-border-primary animate-slide-up max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border-primary sticky top-0 bg-bg-card z-10">
          <h2 className="text-lg font-semibold text-text-primary">More</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-bg-tertiary touch-manipulation" aria-label="Close">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-4 space-y-2">
          {moreMenuItems.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className="flex items-center gap-4 px-4 py-3 rounded-xl bg-bg-tertiary hover:bg-bg-hover touch-manipulation"
              >
                <Icon className="w-6 h-6 text-brand-sky flex-shrink-0" aria-hidden="true" />
                <span className="font-medium text-text-primary">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Admin Navigation (Sidebar + Top Bar)
// ---------------------------------------------------------------------------

const adminNavSections = [
  {
    label: 'Overview',
    items: [
      { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Scoring',
    items: [
      { path: '/admin/scoring', label: 'Live Scoring', icon: Edit },
    ],
  },
  {
    label: 'Management',
    items: [
      { path: '/admin/teams', label: 'Teams', icon: Users },
      { path: '/admin/players', label: 'Players', icon: User },
      { path: '/admin/tournaments', label: 'Tournaments', icon: Trophy },
      { path: '/admin/seasons', label: 'Seasons', icon: Calendar },
      { path: '/admin/fixtures', label: 'Fixtures', icon: ClipboardList },
      { path: '/admin/grounds', label: 'Grounds', icon: MapPin },
      { path: '/admin/match-requests', label: 'Match Requests', icon: MessageSquare },
    ],
  },
  {
    label: 'History & Records',
    items: [
      { path: '/admin/match-history', label: 'Match History', icon: History },
      { path: '/admin/records', label: 'Records', icon: Award },
    ],
  },
  {
    label: 'Media & Data',
    items: [
      { path: '/admin/media', label: 'Media Library', icon: Camera },
      { path: '/admin/backup', label: 'Backup & Restore', icon: Database },
      { path: '/admin/audit-log', label: 'Audit Log', icon: FileText },
    ],
  },
  {
    label: 'Settings',
    items: [
      { path: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function AdminSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const location = useLocation();

  if (typeof window === 'undefined') return null;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full z-50 bg-bg-card border-r border-border-primary transition-transform duration-300 ease-out lg:translate-x-0',
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 lg:translate-x-0'
        )}
        role="navigation"
        aria-label="Admin navigation"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-border-primary">
            <Link to="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-sky flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-text-primary hidden sm:block">BRE Admin</span>
            </Link>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg hover:bg-bg-tertiary touch-manipulation"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-4" aria-label="Admin sections">
            {adminNavSections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="space-y-1">
                <p className="px-3 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
                  {section.label}
                </p>
                {section.items.map(item => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors touch-manipulation',
                        isActive
                          ? 'bg-brand-sky/10 text-brand-sky border-l-4 border-brand-sky'
                          : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-3 border-t border-border-primary">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="w-8 h-8 rounded-full bg-brand-sky/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-sky" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">Admin Panel</p>
                <p className="text-xs text-text-muted truncate">Full access mode</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export function AdminTopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { adminUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 z-30 bg-bg-card/80 backdrop-blur-md border-b border-border-primary lg:pl-64">
      <div className="flex items-center justify-between h-full px-4 sm:px-6">
        {/* Left */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-bg-tertiary touch-manipulation"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-lg font-semibold text-text-primary">Balla Rongdhonu Eleven</h1>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-bg-tertiary touch-manipulation"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-bg-tertiary touch-manipulation"
              aria-label="User menu"
            >
              <div className="w-8 h-8 rounded-full bg-brand-sky/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-sky" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-text-primary">
                {adminUser?.displayName || 'Admin'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Admin Layout Wrapper
// ---------------------------------------------------------------------------

export function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <AdminTopBar onMenuClick={() => setSidebarOpen(true)} />
      <main className="pt-16 lg:pl-64 pb-4 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}