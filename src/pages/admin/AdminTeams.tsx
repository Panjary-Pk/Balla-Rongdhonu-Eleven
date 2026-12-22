// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN TEAMS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Users } from 'lucide-react';

export function AdminTeams() {
  return (
    <AdminPlaceholderPage
      title="Team Management"
      description="Create and manage teams with squads, captains, logos, and statistics."
      icon={Users}
      features={[
        'Create/edit/archive teams',
        'Team logo upload (Cloudinary)',
        'Primary/secondary colors',
        'Squad management (max 15 players)',
        'Captain & vice-captain designation',
        'Match-specific captain override',
        'Team statistics dashboard',
        'Head-to-head records',
        'Transfer players between teams',
        'Preserve historical records on archive',
      ]}
    />
  );
}
