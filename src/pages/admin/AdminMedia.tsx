// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN MEDIA PAGE
// ============================================================================

import { AdminPlaceholderPage } from '../PlaceholderPage';
import { Image } from 'lucide-react';

export function AdminMedia() {
  return (
    <AdminPlaceholderPage
      title="Media Library"
      description="Manage all images for players, teams, and grounds with Cloudinary integration."
      icon={Image}
      features={[
        'Upload images (JPG, PNG, WebP)',
        'Auto-compression & optimization',
        'Crop & resize presets',
        'Organize by type (Player/Team/Ground)',
        'Cloudinary secure upload signatures',
        'Usage monitoring (free tier limits)',
        'Replace/delete images',
        'Reuse existing images',
        'Bulk operations',
        'CDN delivery with transformations',
      ]}
    />
  );
}
