import { useEffect, useRef, useCallback } from 'react';
import { useStudyStore } from '@/stores/useStudyStore';

export function useTimer() {
  const {
    timerStatus, remainingSeconds, presetDuration, customDuration,
    setTimerStatus, tick, resetTimer, completeSession,
  } = useStudyStore();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const duration = customDuration || presetDuration;
  const totalSeconds = duration * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;

  // Timer tick
  useEffect(() => {
    if (timerStatus === 'running') {
      intervalRef.current = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timerStatus, tick]);

  // Auto-complete when finished
  useEffect(() => {
    if (timerStatus === 'finished') {
      completeSession();
    }
  }, [timerStatus, completeSession]);

  const start = useCallback(() => setTimerStatus('running'), [setTimerStatus]);
  const pause = useCallback(() => setTimerStatus('paused'), [setTimerStatus]);
  const resume = useCallback(() => setTimerStatus('running'), [setTimerStatus]);
  const reset = useCallback(() => resetTimer(), [resetTimer]);

  return {
    timerStatus,
    remainingSeconds,
    totalSeconds,
    progress,
    duration,
    start,
    pause,
    resume,
    reset,
  };
}
