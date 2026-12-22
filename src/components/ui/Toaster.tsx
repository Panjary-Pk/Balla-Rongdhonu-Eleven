// ============================================================================
// BALLA RONGDHONU ELEVEN - TOASTER COMPONENT
// ============================================================================

import React from 'react';
import { ToastProvider } from './Toast';

// Re-export the ToastProvider as Toaster for App.tsx compatibility
export const Toaster: React.FC = () => <ToastProvider><> </></ToastProvider>;

// Re-export types and hooks
export type { Toast, ToastType } from './Toast';
export { useToast } from './Toast';