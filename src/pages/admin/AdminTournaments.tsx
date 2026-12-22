// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN TOURNAMENTS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Trophy } from 'lucide-react';

export function AdminTournaments() {
  return (
    <AdminPlaceholderPage
      title="Tournament Management"
      description="Create and manage tournaments with fixtures, points tables, and qualification rules."
      icon={Trophy}
      features={[
        'Create tournaments (League/Knockout/Group+KO/Friendly)',
        'Auto-generate fixtures (Single/Double RR, Groups, Brackets)',
        'Configure points system & bonus points',
        'Qualification rules (top N, best losers)',
        'Net Run Rate calculation (accurate)',
        'Manual fixture editing',
        'Tournament statistics & records',
        'Player of tournament awards',
        'Archive completed tournaments',
        'Duplicate tournament for new season',
      ]}
    />
  );
}
