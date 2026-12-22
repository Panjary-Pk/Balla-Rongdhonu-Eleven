// ============================================================================
// BALLA RONGDHONU ELEVEN - TEAMS PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Users } from 'lucide-react';

export function TeamsPage() {
  return (
    <PlaceholderPage
      title="Teams"
      description="View all teams with squads, statistics, and match history."
      icon={Users}
      features={[
        'Team profiles with logos & colors',
        'Squad management (15 players max)',
        'Captain & vice-captain designation',
        'Team statistics & records',
        'Head-to-head records',
        'Player transfer history',
        'Archive/restore teams',
      ]}
    />
  );
}