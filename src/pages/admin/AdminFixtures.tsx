// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN FIXTURES PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Calendar } from 'lucide-react';

export function AdminFixtures() {
  return (
    <AdminPlaceholderPage
      title="Fixture Management"
      description="Create and manage match fixtures across tournaments and seasons."
      icon={Calendar}
      features={[
        'Manual fixture creation',
        'Auto-generate from tournament config',
        'Date, time & venue assignment',
        'Overs format per match',
        'Match status tracking',
        'Result entry & validation',
        'Reschedule/cancel matches',
        'Filter by tournament/season/team',
        'Bulk fixture operations',
        'Export fixture list',
      ]}
    />
  );
}
