// ============================================================================
// BALLA RONGDHONU ELEVEN - ADMIN LAYOUT
// ============================================================================

import { Outlet } from 'react-router-dom';
import { AdminLayoutWrapper } from '../../components/Navigation';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AdminLayout() {
  return (
    <AdminLayoutWrapper>
      <Outlet />
    </AdminLayoutWrapper>
  );
}
