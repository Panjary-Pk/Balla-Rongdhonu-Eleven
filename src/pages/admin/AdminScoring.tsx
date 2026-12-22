// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN SCORING PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Zap } from 'lucide-react';

export function AdminScoring() {
  return (
    <AdminPlaceholderPage
      title="Live Scoring"
      description="Ball-by-ball scoring interface with one-tap controls for runs, wickets, extras, and match management."
      icon={Zap}
      features={[
        'One-tap run buttons (0, 1, 2, 3, 4, 6)',
        'Wicket dialog with dismissal types',
        'Extras: Wide, No-ball, Bye, Leg-bye, Penalty',
        'Striker/Non-striker & Bowler selection',
        'Manual strike swap & batter change',
        'Undo last ball & edit previous ball',
        'Over completion & innings transition',
        'Powerplay fielding restrictions',
        'DLS interruption & revised targets',
        'Super Over support',
        'Offline-first with auto-sync',
        'Device lock for single scorer',
        'Screen wake lock during scoring',
      ]}
    />
  );
}
