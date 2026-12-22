// ============================================================================
// BALLA RONGDHONU ELEVEN - WAKE LOCK HOOK
// ============================================================================

import { useCallback, useEffect, useRef, useState } from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface WakeLockState {
  isSupported: boolean;
  isActive: boolean;
  error: string | null;
}

interface WakeLockReturn extends WakeLockState {
  requestWakeLock: () => Promise<void>;
  releaseWakeLock: () => Promise<void>;
  toggleWakeLock: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWakeLock(): WakeLockReturn {
  const [state, setState] = useState<WakeLockState>({
    isSupported: false,
    isActive: false,
    error: null,
  });
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Check support
  useEffect(() => {
    const supported = 'wakeLock' in navigator;
    setState(prev => ({ ...prev, isSupported: supported }));
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (!state.isSupported) {
      setState(prev => ({ ...prev, error: 'Wake Lock API not supported' }));
      return;
    }

    try {
      const wakeLock = await navigator.wakeLock.request('screen');
      wakeLockRef.current = wakeLock;

      wakeLock.addEventListener('release', () => {
        setState(prev => ({ ...prev, isActive: false }));
        wakeLockRef.current = null;
      });

      setState(prev => ({ ...prev, isActive: true, error: null }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to acquire wake lock';
      setState(prev => ({ ...prev, error: message, isActive: false }));
      console.warn('Wake Lock error:', error);
    }
  }, [state.isSupported]);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setState(prev => ({ ...prev, isActive: false }));
      } catch (error) {
        console.warn('Failed to release wake lock:', error);
      }
    }
  }, []);

  const toggleWakeLock = useCallback(async () => {
    if (state.isActive) {
      await releaseWakeLock();
    } else {
      await requestWakeLock();
    }
  }, [state.isActive, requestWakeLock, releaseWakeLock]);

  // Handle visibility change
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && wakeLockRef.current === null && state.isSupported) {
        // Re-acquire wake lock when tab becomes visible again
        await requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [requestWakeLock, state.isSupported]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(console.warn);
      }
    };
  }, []);

  return {
    ...state,
    requestWakeLock,
    releaseWakeLock,
    toggleWakeLock,
  };
}

// ---------------------------------------------------------------------------
// Convenience hook for scoring (auto-request on mount)
// ---------------------------------------------------------------------------

export function useScoringWakeLock(enabled = true) {
  const { requestWakeLock, releaseWakeLock, ...rest } = useWakeLock();

  useEffect(() => {
    if (enabled) {
      requestWakeLock();
    }
    return () => {
      if (enabled) {
        releaseWakeLock();
      }
    };
  }, [enabled, requestWakeLock, releaseWakeLock]);

  return { requestWakeLock, releaseWakeLock, ...rest };
}