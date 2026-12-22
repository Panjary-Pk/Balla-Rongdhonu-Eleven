// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN MATCH REQUESTS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { MessageSquare } from 'lucide-react';

export function AdminMatchRequests() {
  return (
    <AdminPlaceholderPage
      title="Match Requests"
      description="Review and approve match requests submitted by opponent teams."
      icon={MessageSquare}
      features={[
        'View pending match requests',
        'Opponent team & captain details',
        'Contact info (Phone/WhatsApp)',
        'Proposed date, time & venue',
        'Overs format & notes',
        'Approve/Reject with notes',
        'Convert approved to fixture',
        'WhatsApp handoff for coordination',
        'Request history & audit trail',
        'Spam protection & rate limiting',
      ]}
    />
  );
}
