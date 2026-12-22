// ============================================================================
// BALLA RONGDHONU ELEVEN - GROUNDS PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { MapPin } from 'lucide-react';

export function GroundsPage() {
  return (
    <PlaceholderPage
      title="Grounds"
      description="Manage cricket grounds with pitch details, boundary sizes, and match history."
      icon={MapPin}
      features={[
        'Ground profiles with photos',
        'Pitch type classification',
        'Boundary measurements',
        'Ground statistics & records',
        'Match history per ground',
        'Average scores tracking',
        'Reuse grounds for fixtures',
      ]}
    />
  );
}