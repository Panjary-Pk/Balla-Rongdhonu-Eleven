// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN MATCH HISTORY PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { History } from 'lucide-react';

export function AdminMatchHistory() {
  return (
    <AdminPlaceholderPage
      title="Match History"
      description="View and manage all completed matches with full scorecards and statistics."
      icon={History}
      features={[
        'Filter by season, tournament, team, date range',
        'Match list with status & result',
        'View full scorecards',
        'Edit match details (admin only)',
        'Delete matches (with confirmation)',
        'Export match data (JSON/CSV)',
        'Replay match ball-by-ball',
        'DLS & Super Over records',
        'Audit log per match',
      ]}
    />
  );
}
