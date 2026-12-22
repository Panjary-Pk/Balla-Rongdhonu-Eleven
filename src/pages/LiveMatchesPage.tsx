// ============================================================================
// BALLA RONGDHONU ELEVEN - LIVE MATCHES PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Zap } from 'lucide-react';

export function LiveMatchesPage() {
  return (
    <PlaceholderPage
      title="Live Matches"
      description="Watch live cricket matches with real-time scores, ball-by-ball updates, and match statistics."
      icon={Zap}
      features={[
        'Real-time score updates via Firebase',
        'Ball-by-ball commentary',
        'Live partnerships & fall of wickets',
        'Current & required run rates',
        'Push notifications for wickets/milestones',
        'Share live match links',
      ]}
    />
  );
}