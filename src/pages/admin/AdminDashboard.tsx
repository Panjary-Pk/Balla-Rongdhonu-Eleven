// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN DASHBOARD
// ============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';
import {
  Users,
  UserPlus,
  Trophy,
  Calendar,
  Zap,
  Database,
  ChevronRight,
  Plus,
  AlertTriangle,
  CheckCircle,
  Table,
  MapPin,
  History,
  Award,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardContent } from '../../components/ui/Card';
import { AdminLayoutWrapper } from '../../components/Navigation';

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const stats = [
  { label: 'Total Teams', value: '12', icon: Users, color: 'text-brand-sky', bg: 'bg-brand-sky/10', trend: '+2 this season', trendColor: 'text-brand-green' },
  { label: 'Total Players', value: '247', icon: UserPlus, color: 'text-brand-green', bg: 'bg-brand-green/10', trend: '+12 this month', trendColor: 'text-brand-green' },
  { label: 'Active Tournaments', value: '3', icon: Trophy, color: 'text-brand-amber', bg: 'bg-brand-amber/10', trend: '1 completing soon', trendColor: 'text-brand-amber' },
  { label: 'Active Seasons', value: '2', icon: Calendar, color: 'text-brand-purple', bg: 'bg-brand-purple/10', trend: 'Season 2027 upcoming', trendColor: 'text-brand-purple' },
];

const quickActions = [
  { label: 'Start Scoring', description: 'Begin live match scoring', icon: Zap, path: '/admin/scoring', color: 'bg-brand-sky', primary: true },
  { label: 'Create Match', description: 'Set up a new fixture', icon: Plus, path: '/admin/fixtures', color: 'bg-brand-green' },
  { label: 'Add Team', description: 'Register a new team', icon: Users, path: '/admin/teams', color: 'bg-brand-purple' },
  { label: 'Register Player', description: 'Add player to database', icon: UserPlus, path: '/admin/players', color: 'bg-brand-amber' },
  { label: 'New Tournament', description: 'Create tournament structure', icon: Trophy, path: '/admin/tournaments', color: 'bg-brand-red' },
  { label: 'Manage Seasons', description: 'Configure season settings', icon: Calendar, path: '/admin/seasons', color: 'bg-brand-sky' },
];

const recentActivity = [
  { type: 'match', title: 'Balla Rongdhonu vs Eleven Stars', description: 'Match completed - Balla Rongdhonu won by 5 wickets', time: '2 hours ago', status: 'completed' },
  { type: 'player', title: 'New Player Registered', description: 'Rahul Sharma added to Balla Rongdhonu', time: '4 hours ago', status: 'success' },
  { type: 'tournament', title: 'Season 2026 League', description: 'Fixture generated for Round 5', time: '6 hours ago', status: 'info' },
  { type: 'backup', title: 'Automatic Backup Completed', description: 'Database backup saved to cloud storage', time: '12 hours ago', status: 'success' },
];

const pendingItems = [
  { label: 'Match Requests', count: 3, icon: AlertTriangle, path: '/admin/match-requests', color: 'text-brand-amber' },
  { label: 'Unsynced Events', count: 0, icon: CheckCircle, path: '/admin/backup', color: 'text-brand-green' },
  { label: 'Backup Status', count: 1, icon: Database, path: '/admin/backup', color: 'text-brand-sky' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AdminDashboard() {
  return (
    <AdminLayoutWrapper>
      <div className="space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Dashboard</h1>
            <p className="text-text-secondary mt-1">Welcome back! Here's what's happening with your tournaments.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin/backup">
              <Button variant="secondary">
                <Plus className="w-4 h-4 mr-2" />
                Manual Backup
              </Button>
            </Link>
            <Link to="/admin/scoring">
              <Button>
                <Zap className="w-4 h-4 mr-2" />
                Live Scoring
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} variant="outlined" hover>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-text-muted">{stat.label}</p>
                      <p className="text-3xl font-bold text-text-primary mt-1 tabular-nums">{stat.value}</p>
                      <p className={cn('text-xs mt-2', stat.trendColor)}>{stat.trend}</p>
                    </div>
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', stat.bg)}>
                      <Icon className={cn('w-6 h-6', stat.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions & Pending Items */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-text-primary">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link key={index} to={action.path} className="block">
                    <Card variant="outlined" hover className="h-full transition-all">
                      <CardContent className="p-5 h-full flex flex-col">
                        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center mb-4', action.color)}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-semibold text-text-primary">{action.label}</h3>
                        <p className="text-sm text-text-muted mt-1 flex-1">{action.description}</p>
                        <ChevronRight className={cn('w-4 h-4 text-text-muted mt-2 self-end', action.primary && 'text-brand-sky')} />
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Pending & Recent */}
          <div className="space-y-6">
            {/* Pending Items */}
            <Card>
              <CardHeader title="Requires Attention" />
              <CardContent className="space-y-3">
                {pendingItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <Link key={index} to={item.path} className="block">
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-tertiary/50 hover:bg-bg-tertiary transition-colors">
                        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', `${item.color}/10`)}>
                          <Icon className={cn('w-5 h-5', item.color)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-text-primary">{item.label}</p>
                          <p className="text-sm text-text-muted">{item.count} pending</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text-muted" />
                      </div>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader title="Recent Activity" action={
                <Link to="/admin/audit-log" className="text-sm text-brand-sky hover:underline">View All</Link>
              } />
              <CardContent className="space-y-3">
                {recentActivity.map((activity, index) => {
                  const icons: Record<string, typeof Zap> = {
                    match: Zap,
                    player: UserPlus,
                    tournament: Trophy,
                    backup: Database,
                  };
                  const Icon = icons[activity.type] || Zap;
                  const statusColors: Record<string, string> = {
                    completed: 'text-brand-green',
                    success: 'text-brand-green',
                    info: 'text-brand-sky',
                    warning: 'text-brand-amber',
                  };
                  const statusColor = statusColors[activity.status] || 'text-brand-sky';
                  return (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-xl hover:bg-bg-tertiary/50 transition-colors">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', `${statusColor}/10`)}>
                        <Icon className={cn('w-4 h-4', statusColor)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-text-primary">{activity.title}</p>
                        <p className="text-sm text-text-muted">{activity.description}</p>
                      </div>
                      <span className="text-xs text-text-muted whitespace-nowrap">{activity.time}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <NavCard icon={Users} label="Teams" count="12" path="/admin/teams" color="text-brand-sky" bg="bg-brand-sky/10" />
          <NavCard icon={UserPlus} label="Players" count="247" path="/admin/players" color="text-brand-green" bg="bg-brand-green/10" />
          <NavCard icon={Trophy} label="Tournaments" count="3" path="/admin/tournaments" color="text-brand-amber" bg="bg-brand-amber/10" />
          <NavCard icon={Calendar} label="Seasons" count="2" path="/admin/seasons" color="text-brand-purple" bg="bg-brand-purple/10" />
          <NavCard icon={Table} label="Fixtures" count="24" path="/admin/fixtures" color="text-brand-sky" bg="bg-brand-sky/10" />
          <NavCard icon={MapPin} label="Grounds" count="5" path="/admin/grounds" color="text-brand-green" bg="bg-brand-green/10" />
          <NavCard icon={History} label="Match History" count="156" path="/admin/match-history" color="text-brand-purple" bg="bg-brand-purple/10" />
          <NavCard icon={Award} label="Records" count="89" path="/admin/records" color="text-brand-amber" bg="bg-brand-amber/10" />
        </div>
      </div>
    </AdminLayoutWrapper>
  );
}

// ---------------------------------------------------------------------------
// Nav Card Component
// ---------------------------------------------------------------------------

function NavCard({
  icon: Icon,
  label,
  count,
  path,
  color,
  bg,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number | string;
  path: string;
  color: string;
  bg: string;
}) {
  return (
    <Link to={path} className="block">
      <Card variant="outlined" hover className="h-full transition-all">
        <CardContent className="p-5 h-full flex flex-col">
          <div className="flex items-center justify-between">
            <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', bg)}>
              <Icon className={cn('w-5 h-5', color)} />
            </div>
            <span className="text-2xl font-bold text-text-primary tabular-nums">{count}</span>
          </div>
          <h3 className="font-semibold text-text-primary mt-4 mb-1">{label}</h3>
          <p className="text-sm text-text-muted flex-1">Manage {label.toLowerCase()}</p>
          <ChevronRight className="w-4 h-4 text-text-muted mt-2 self-end" />
        </CardContent>
      </Card>
    </Link>
  );
}
