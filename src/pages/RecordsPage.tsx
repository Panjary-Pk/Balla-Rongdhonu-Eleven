// ============================================================================
// BALLA RONGDHONU ELEVEN - RECORDS PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Award } from 'lucide-react';

export function RecordsPage() {
  return (
    <PlaceholderPage
      title="Historical Records"
      description="All-time cricket records for teams, players, tournaments, and seasons."
      icon={Award}
      features={[
        'Team records (highest/lowest scores, biggest wins)',
        'Player records (most runs, wickets, centuries)',
        'Tournament records (champions, top performers)',
        'Season-wise record books',
        'Head-to-head records',
        'Partnership records',
        'Auto-generated from verified matches',
        'Export records as PDF',
      ]}
    />
  );
}