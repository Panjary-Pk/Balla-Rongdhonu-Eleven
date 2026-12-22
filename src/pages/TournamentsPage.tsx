// ============================================================================
// BALLA RONGDHONU ELEVEN - TOURNAMENTS PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Trophy } from 'lucide-react';

export function TournamentsPage() {
  return (
    <PlaceholderPage
      title="Tournaments"
      description="Manage and view all tournaments with fixtures, points tables, and statistics."
      icon={Trophy}
      features={[
        'Create tournaments (League, Knockout, Group+KO)',
        'Auto-generate fixtures',
        'Configure points system & qualification',
        'Tournament statistics & records',
        'Player of tournament awards',
        'Archive completed tournaments',
      ]}
    />
  );
}