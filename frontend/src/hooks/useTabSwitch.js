import { useEffect, useCallback, useRef } from 'react';

export const useTabSwitch = (onTabSwitch, enabled = true) => {
  const violationCountRef = useRef(0);
  const lastViolationTimeRef = useRef(0);

  const handleViolation = useCallback((type) => {
    const now = Date.now();
    // Prevent double counting if both events fire within 1 second
    if (now - lastViolationTimeRef.current < 1000) {
      return;
    }
    lastViolationTimeRef.current = now;
    violationCountRef.current += 1;
    
    onTabSwitch?.({
      count: violationCountRef.current,
      type,
      timestamp: new Date().toISOString(),
    });
  }, [onTabSwitch]);

  const handleVisibilityChange = useCallback(() => {
    if (document.hidden && enabled) {
      handleViolation('TAB_SWITCH');
    }
  }, [enabled, handleViolation]);

  const handleBlur = useCallback(() => {
    if (enabled) {
      handleViolation('WINDOW_BLUR');
    }
  }, [enabled, handleViolation]);

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, handleVisibilityChange, handleBlur]);

  const resetViolationCount = useCallback(() => {
    violationCountRef.current = 0;
  }, []);

  return {
    violationCount: violationCountRef.current,
    resetViolationCount,
  };
};
