// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN GROUNDS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { MapPin } from 'lucide-react';

export function AdminGrounds() {
  return (
    <AdminPlaceholderPage
      title="Ground Management"
      description="Manage cricket grounds with pitch details, photos, and match statistics."
      icon={MapPin}
      features={[
        'Create/edit grounds with photos',
        'Pitch type (Turf/Mat/Artificial/Concrete)',
        'Boundary size measurements',
        'Ground description & location',
        'Ground statistics (avg scores, records)',
        'Match history per ground',
        'Reuse grounds for fixtures',
        'Photo upload with optimization',
      ]}
    />
  );
}
