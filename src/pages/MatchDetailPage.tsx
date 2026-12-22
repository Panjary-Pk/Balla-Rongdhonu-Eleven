// ============================================================================
// BALLA RONGDHONU ELEVEN - MATCH DETAIL PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Target } from 'lucide-react';

export function MatchDetailPage() {
  return (
    <PlaceholderPage
      title="Match Detail"
      description="View complete match scorecard with batting, bowling stats, partnerships, and fall of wickets."
      icon={Target}
      backPath="/live"
      features={[
        'Full batting scorecard with strike rates',
        'Bowling figures with economy rates',
        'Partnership breakdown',
        'Fall of wickets timeline',
        'Over-by-over summary',
        'DLS par scores & revised targets',
        'Super Over details',
        'Export scorecard as PDF/PNG',
      ]}
    />
  );
}