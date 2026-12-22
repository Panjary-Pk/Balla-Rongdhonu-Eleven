// ============================================================================
// BALLA RONGDHONU ELEVEN - POINTS TABLE PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { Table } from 'lucide-react';

export function PointsTablePage() {
  return (
    <PlaceholderPage
      title="Points Table"
      description="View tournament standings with points, net run rate, and qualification status."
      icon={Table}
      features={[
        'Auto-calculated points & NRR',
        'Group & combined tables',
        'Qualification scenarios',
        'Form guide (last 5 matches)',
        'Head-to-head records',
        'Export as CSV/PDF',
      ]}
    />
  );
}