// ============================================================================
// BALLA RONGDHONU ELEVEN - MATCH REQUEST PAGE
// ============================================================================

import { PlaceholderPage } from './PlaceholderPage';
import { MessageSquare } from 'lucide-react';

export function MatchRequestPage() {
  return (
    <PlaceholderPage
      title="Request a Match"
      description="Submit a match request to challenge Balla Rongdhonu Eleven."
      icon={MessageSquare}
      features={[
        'Opponent team details',
        'Captain contact info (Phone/WhatsApp)',
        'Proposed date, time & venue',
        'Overs format selection',
        'Additional notes',
        'Admin approval workflow',
        'WhatsApp handoff for coordination',
        'Spam protection & validation',
      ]}
    />
  );
}