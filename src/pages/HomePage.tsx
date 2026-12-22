// ============================================================================
// BALLA RONGDHONU ELEVEN - HOME PAGE
// ============================================================================

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Trophy,
  Calendar,
  Users,
  Award,
  Shield,
  Clock,
  Target,
  TrendingUp,
  ChevronRight,
  CheckCircle,
  Database,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { SpectatorNavigation, SpectatorMoreMenu } from '../components/Navigation';
import { useState } from 'react';

// ---------------------------------------------------------------------------
// Mock Data (Replace with real data from Firebase)
// ---------------------------------------------------------------------------

const mockLiveMatch = {
  id: 'match-1',
  teamA: { name: 'Balla Rongdhonu', shortName: 'BR', color: '#0ea5e9', logo: null, score: '156/4', overs: '18.2' },
  teamB: { name: 'Eleven Stars', shortName: 'ES', color: '#a855f7', logo: null, score: '142/6', overs: '18.0' },
  status: 'live' as const,
  currentRunRate: 8.5,
  requiredRunRate: 7.8,
  target: 180,
};

const mockUpcomingMatches = [
  { id: '1', teamA: 'Balla Rongdhonu', teamB: 'Royal Challengers', date: '2026-12-25', time: '14:00', ground: 'Main Ground', tournament: 'Season 2026 League' },
  { id: '2', teamA: 'Eleven Stars', teamB: 'Thunder Bolts', date: '2026-12-26', time: '10:00', ground: 'Practice Ground', tournament: 'Season 2026 League' },
  { id: '3', teamA: 'Lions CC', teamB: 'Eagles XI', date: '2026-12-27', time: '14:00', ground: 'Main Ground', tournament: 'Season 2026 Cup' },
];

const mockRecentResults = [
  { id: '1', teamA: 'Balla Rongdhonu', teamB: 'Warriors', winner: 'Balla Rongdhonu', margin: '5 wickets', date: '2026-12-20' },
  { id: '2', teamA: 'Titans', teamB: 'Eleven Stars', winner: 'Eleven Stars', margin: '12 runs', date: '2026-12-19' },
  { id: '3', teamA: 'Royal Challengers', teamB: 'Lions CC', winner: 'Royal Challengers', margin: '3 wickets', date: '2026-12-18' },
];

const mockPointsTable = [
  { pos: 1, team: 'Balla Rongdhonu', played: 8, won: 6, lost: 1, tied: 0, nr: 1, points: 13, nrr: 1.245 },
  { pos: 2, team: 'Eleven Stars', played: 8, won: 5, lost: 2, tied: 0, nr: 1, points: 11, nrr: 0.892 },
  { pos: 3, team: 'Royal Challengers', played: 8, won: 4, lost: 3, tied: 0, nr: 1, points: 9, nrr: 0.456 },
  { pos: 4, team: 'Thunder Bolts', played: 8, won: 3, lost: 4, tied: 0, nr: 1, points: 7, nrr: -0.234 },
];

// ---------------------------------------------------------------------------
// Helper Components
// ---------------------------------------------------------------------------

function StatCard({ icon: Icon, label, value, trend }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; trend: string }) {
  return (
    <Card variant="outlined">
      <CardContent className="p-4 sm:p-5 text-center">
        <div className="w-12 h-12 rounded-xl bg-brand-sky/10 flex items-center justify-center mx-auto mb-3">
          <Icon className="w-6 h-6 text-brand-sky" />
        </div>
        <p className="text-3xl font-bold text-text-primary tabular-nums">{value}</p>
        <p className="text-sm text-text-muted mt-1">{label}</p>
        <p className="text-xs text-brand-green mt-1">{trend}</p>
      </CardContent>
    </Card>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: React.ComponentType<{ className?: string }>; title: string; description: string }) {
  return (
    <Card variant="outlined" hover>
      <CardContent className="p-6 text-center">
        <div className="w-14 h-14 rounded-xl bg-brand-sky/10 flex items-center justify-center mx-auto mb-4">
          <Icon className="w-7 h-7 text-brand-sky" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
        <p className="text-text-secondary">{description}</p>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function HomePage() {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-navy via-brand-slate to-brand-navy" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-brand-sky/10 via-transparent to-brand-purple/10" />
        <div className="relative px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-sky/10 border border-brand-sky/30 text-brand-sky text-sm font-medium mb-6 animate-fade-in">
              <Zap className="w-4 h-4" />
              <span>Live Scoring Active</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary mb-4 animate-slide-up">
              Balla Rongdhonu Eleven
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-8 animate-slide-up delay-100">
              Professional cricket scoring &amp; tournament management.
              Real-time. Offline-first. Built for the ground.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up delay-200">
              <Link to="/live">
                <Button size="lg" rightIcon={<ChevronRight className="w-5 h-5" />}>
                  View Live Matches
                </Button>
              </Link>
              <Link to="/fixtures">
                <Button variant="outline" size="lg">
                  Upcoming Fixtures
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Live Match Indicator */}
        {mockLiveMatch && (
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 z-10">
            <Link to={`/match/${mockLiveMatch.id}`} className="block">
              <div className="bg-bg-card border border-border-primary rounded-2xl p-4 sm:p-6 max-w-4xl mx-auto px-4 shadow-2xl animate-slide-up">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-brand-green animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-current" />
                    <span className="text-sm font-semibold">LIVE NOW</span>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-6 text-center flex-1">
                    <div className="flex-1">
                      <p className="font-semibold text-text-primary">{mockLiveMatch.teamA.name}</p>
                      <p className="text-2xl font-bold tabular-nums text-brand-sky">{mockLiveMatch.teamA.score}</p>
                      <p className="text-sm text-text-muted">{mockLiveMatch.teamA.overs} ov</p>
                    </div>
                    <div className="px-4 border-x border-border-primary">
                      <p className="text-sm text-text-muted">Target: {mockLiveMatch.target}</p>
                      <p className="text-sm text-text-muted">RR: {mockLiveMatch.currentRunRate} | RRR: {mockLiveMatch.requiredRunRate}</p>
                    </div>
                    <div className="flex-1 text-right">
                      <p className="font-semibold text-text-primary">{mockLiveMatch.teamB.name}</p>
                      <p className="text-2xl font-bold tabular-nums text-brand-purple">{mockLiveMatch.teamB.score}</p>
                      <p className="text-sm text-text-muted">{mockLiveMatch.teamB.overs} ov</p>
                    </div>
                  </div>
                  <ChevronRight className="w-6 h-6 text-text-muted flex-shrink-0" />
                </div>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* Stats Grid */}
      <section className="px-4 sm:px-6 lg:px-8 py-8 -mt-6 relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-6xl mx-auto">
          <StatCard icon={Trophy} label="Active Tournaments" value="3" trend="+1 this season" />
          <StatCard icon={Users} label="Registered Players" value="247" trend="+12 this month" />
          <StatCard icon={Calendar} label="Matches This Season" value="156" trend="92% complete" />
          <StatCard icon={Award} label="Total Sixes Hit" value="1,234" trend="Record pace" />
        </div>
      </section>

      {/* Upcoming Matches */}
      <section className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary">Upcoming Fixtures</h2>
            <Link to="/fixtures" className="text-sm text-brand-sky hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {mockUpcomingMatches.slice(0, 3).map(match => (
              <Link key={match.id} to="/fixtures" className="block">
                <Card variant="outlined" hover className="transition-all">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-brand-sky/10 flex items-center justify-center flex-shrink-0">
                          <Calendar className="w-6 h-6 text-brand-sky" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-text-primary truncate">{match.teamA} vs {match.teamB}</p>
                          <p className="text-sm text-text-muted">{match.tournament}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-medium text-text-primary">{match.date}</p>
                        <p className="text-sm text-text-muted">{match.time} • {match.ground}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Results & Points Table */}
      <section className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6">
          {/* Recent Results */}
          <Card>
            <CardHeader title="Recent Results" action={
              <Link to="/fixtures" className="text-sm text-brand-sky hover:underline">View All</Link>
            } />
            <CardContent className="p-0">
              <div className="space-y-3 p-4">
                {mockRecentResults.slice(0, 3).map(result => (
                  <div key={result.id} className="flex items-center justify-between gap-4 py-3 border-b border-border-primary last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-green/10 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-brand-green" />
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{result.teamA} vs {result.teamB}</p>
                        <p className="text-sm text-text-muted">{result.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-brand-green">{result.winner}</p>
                      <p className="text-sm text-text-muted">{result.margin}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Points Table */}
          <Card>
            <CardHeader title="Points Table" subtitle="Season 2026 League" action={
              <Link to="/points-table" className="text-sm text-brand-sky hover:underline">Full Table</Link>
            } />
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-primary">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Pos</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Team</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">P</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">W</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">L</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">Pts</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider">NRR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-primary">
                    {mockPointsTable.map(team => (
                      <tr key={team.team} className="hover:bg-bg-tertiary/50">
                        <td className="px-4 py-3 text-sm font-bold text-text-primary">{team.pos}</td>
                        <td className="px-4 py-3 text-sm font-medium text-text-primary">{team.team}</td>
                        <td className="px-4 py-3 text-sm text-right text-text-secondary tabular-nums">{team.played}</td>
                        <td className="px-4 py-3 text-sm text-right text-brand-green tabular-nums">{team.won}</td>
                        <td className="px-4 py-3 text-sm text-right text-brand-red tabular-nums">{team.lost}</td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-text-primary tabular-nums">{team.points}</td>
                        <td className="px-4 py-3 text-sm text-right text-text-secondary tabular-nums">{team.nrr > 0 ? '+' : ''}{team.nrr.toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-4">Built for Cricket</h2>
            <p className="text-text-secondary max-w-2xl mx-auto">Everything you need to run professional tournaments from your phone</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon={Shield} title="Offline-First Scoring" description="Score matches without internet. Data syncs automatically when you're back online." />
            <FeatureCard icon={Target} title="Accurate DLS & Super Over" description="Standard Duckworth-Lewis-Stern calculations with official resource tables." />
            <FeatureCard icon={TrendingUp} title="Complete Statistics" description="Career, season, and tournament stats for every player and team." />
            <FeatureCard icon={Users} title="Global Player Database" description="Players can belong to multiple teams with transfer history preserved." />
            <FeatureCard icon={Clock} title="One-Tap Scoring" description="Large touch targets designed for one-handed use at the ground." />
            <FeatureCard icon={Database} title="Backup & Restore" description="Full database backup with JSON/CSV export and one-click restore." />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <Card variant="elevated" className="bg-gradient-to-br from-brand-slate to-brand-navy border-brand-sky/30">
            <CardContent className="py-12 px-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-4">Ready to Start Scoring?</h2>
              <p className="text-text-secondary mb-8">Sign in as admin to create tournaments, manage teams, and score live matches.</p>
              <Link to="/login">
                <Button size="lg" rightIcon={<ChevronRight className="w-5 h-5" />}>
                  Admin Login
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Bottom spacing for nav */}
      <div className="h-24" />

      {/* Navigation */}
      <SpectatorNavigation />
      <SpectatorMoreMenu isOpen={moreMenuOpen} onClose={() => setMoreMenuOpen(false)} />
    </div>
  );
}