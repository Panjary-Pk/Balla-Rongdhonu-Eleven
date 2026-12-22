// ============================================================================
// BALLA RONGDHONU ELEVEN - FIXTURES PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Calendar } from 'lucide-react';

export function FixturesPage() {
  return (
    <PlaceholderPage
      title="Fixtures"
      description="Browse all upcoming and past match fixtures across tournaments and seasons."
      icon={Calendar}
      features={[
        'Filter by tournament, season, team',
        'Upcoming & past match views',
        'Date, time & venue details',
        'Match status indicators',
        'Quick navigation to live scoring',
        'Export fixture list as CSV',
      ]}
    />
  );
}