import { useEffect, useCallback, useRef } from 'react';

export const useTabSwitch = (onTabSwitch, enabled = true) => {
  const violationCountRef = useRef(0);

  const handleVisibilityChange = useCallback(() => {
    if (document.hidden && enabled) {
      violationCountRef.current += 1;
      onTabSwitch?.({
        count: violationCountRef.current,
        type: 'TAB_SWITCH',
        timestamp: new Date().toISOString(),
      });
    }
  }, [enabled, onTabSwitch]);

  const handleBlur = useCallback(() => {
    if (enabled) {
      violationCountRef.current += 1;
      onTabSwitch?.({
        count: violationCountRef.current,
        type: 'WINDOW_BLUR',
        timestamp: new Date().toISOString(),
      });
    }
  }, [enabled, onTabSwitch]);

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
