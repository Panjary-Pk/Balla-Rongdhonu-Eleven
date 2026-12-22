// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN SETTINGS PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Settings } from 'lucide-react';

export function AdminSettings() {
  return (
    <AdminPlaceholderPage
      title="Settings"
      description="Configure application settings, security, integrations, and preferences."
      icon={Settings}
      features={[
        'General: App name, default overs, formats',
        'Scoring: DLS method, Super Over rules',
        'Tournament: Default points, qualification',
        'Players: Multi-team eligibility, squad size',
        'Media: Cloudinary config, image limits',
        'Backup: Schedule, retention, cloud target',
        'Security: Admin email, session timeout',
        'Notifications: WhatsApp number',
        'Theme: Default dark/light, accents',
        'PWA: Install prompt, offline config',
      ]}
    />
  );
}
