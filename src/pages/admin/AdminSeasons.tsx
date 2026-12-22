// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN SEASONS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Calendar } from 'lucide-react';

export function AdminSeasons() {
  return (
    <AdminPlaceholderPage
      title="Season Management"
      description="Manage cricket seasons with their own tournaments, fixtures, and historical records."
      icon={Calendar}
      features={[
        'Create seasons (e.g., Season 2026, 2027)',
        'Season date ranges',
        'Tournament grouping per season',
        'Friendly matches per season',
        'Season statistics & records',
        'Archive completed seasons (read-only)',
        'Prevent editing archived seasons',
        'Cross-season career statistics',
        'Season-wise points tables',
        'Duplicate season structure',
      ]}
    />
  );
}
