// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN PLAYERS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { User } from 'lucide-react';

export function AdminPlayers() {
  return (
    <AdminPlaceholderPage
      title="Player Management"
      description="Global player database with career stats, multi-team memberships, and transfer history."
      icon={User}
      features={[
        'Add/edit players with unique IDs',
        'Photo upload with crop (Cloudinary)',
        'Playing role, batting/bowling style',
        'Date of birth, phone (admin-only)',
        'Player status (Active/Injured/Retired)',
        'Multi-team membership with jersey #',
        'Transfer history preserved',
        'Career/season/tournament statistics',
        'Duplicate name detection warning',
        'Tournament eligibility rules',
        'Bulk import/export CSV',
      ]}
    />
  );
}
