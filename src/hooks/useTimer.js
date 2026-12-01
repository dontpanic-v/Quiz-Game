
import { useState, useEffect, useRef, useCallback } from "react";

export function useTimer(seconds, onTimeUp) {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const [isRunning, setIsRunning] = useState(true);

  // Counts against the clock instead of counting ticks: browsers slow down or stop timers in
  // a hidden tab or on a locked phone, and that must not give a player extra time.
  const deadlineRef = useRef(0);
  const remainingRef = useRef(seconds * 1000);

  const onTimeUpRef = useRef(onTimeUp);
  const hasCalledRef = useRef(false);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    if (!isRunning) return;

    deadlineRef.current = Date.now() + remainingRef.current;

    const interval = setInterval(() => {
      const left = Math.max(deadlineRef.current - Date.now(), 0);
      setSecondsLeft(Math.ceil(left / 1000));
    }, 200);

    return () => {
      clearInterval(interval);
      // Paused: keep what is left, for when it starts again.
      remainingRef.current = Math.max(deadlineRef.current - Date.now(), 0);
    };
  }, [isRunning]); 

  useEffect(() => {
    if (secondsLeft === 0 && !hasCalledRef.current) {
      hasCalledRef.current = true;
      setIsRunning(false);
      onTimeUpRef.current();
    }
  }, [secondsLeft]);

  const start = useCallback(() => {
    if (secondsLeft > 0) {
      setIsRunning(true);
    }
  }, [secondsLeft]);

  const stop = useCallback(() => {
    setIsRunning(false);
  }, []);

  // Starts from the full time, or from what was left of it earlier.
  const reset = useCallback((ms = seconds * 1000) => {
    hasCalledRef.current = false;
    remainingRef.current = ms;
    deadlineRef.current = Date.now() + ms;
    setSecondsLeft(Math.ceil(ms / 1000));
    setIsRunning(true);
  }, [seconds]);

  const getRemaining = useCallback(
    () => Math.max(deadlineRef.current - Date.now(), 0),
    [],
  );

  return {
    secondsLeft,
    isRunning,
    start,
    stop,
    reset,
    getRemaining,
  };
}
