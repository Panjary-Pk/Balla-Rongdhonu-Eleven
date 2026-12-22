// ============================================================================
// BALLA RONGDHONU ELEVEN - PLAYERS PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { User } from 'lucide-react';

export function PlayersPage() {
  return (
    <PlaceholderPage
      title="Players"
      description="Global player database with career statistics, team memberships, and transfer history."
      icon={User}
      features={[
        'Global player profiles (unique IDs)',
        'Career, season & tournament stats',
        'Multi-team membership with jersey numbers',
        'Transfer history preserved',
        'Player search & filters',
        'Duplicate name detection',
        'Photo upload via Cloudinary',
        'Export player data as CSV',
      ]}
    />
  );
}