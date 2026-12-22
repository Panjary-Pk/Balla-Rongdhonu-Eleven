// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN RECORDS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Award } from 'lucide-react';

export function AdminRecords() {
  return (
    <AdminPlaceholderPage
      title="Records Management"
      description="Manage and view all-time cricket records for teams, players, tournaments, and seasons."
      icon={Award}
      features={[
        'Auto-generate records from verified matches',
        'Team records (highest/lowest scores, margins)',
        'Player records (runs, wickets, centuries)',
        'Tournament records (champions, top performers)',
        'Season-specific record books',
        'Partnership & fall of wicket records',
        'Manual record corrections (audited)',
        'Export records as PDF/CSV',
        'Record verification status',
      ]}
    />
  );
}
