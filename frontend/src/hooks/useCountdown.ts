import { useState, useEffect, useCallback } from 'react';

interface CountdownOptions {
  duration?: number;
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  autoStart?: boolean;
}

export const useCountdown = ({
  duration = 3,
  onComplete,
  onTick,
  autoStart = false
}: CountdownOptions = {}) => {
  const [remaining, setRemaining] = useState(duration);
  const [isActive, setIsActive] = useState(autoStart);
  const [isComplete, setIsComplete] = useState(false);

  const start = useCallback(() => {
    setIsActive(true);
    setIsComplete(false);
    setRemaining(duration);
  }, [duration]);

  const stop = useCallback(() => {
    setIsActive(false);
  }, []);

  const reset = useCallback(() => {
    setIsActive(false);
    setIsComplete(false);
    setRemaining(duration);
  }, [duration]);

  useEffect(() => {
    if (!isActive || remaining <= 0) {
      if (remaining <= 0 && isActive) {
        setIsActive(false);
        setIsComplete(true);
        onComplete?.();
      }
      return;
    }

    const timer = setTimeout(() => {
      const newRemaining = remaining - 1;
      setRemaining(newRemaining);
      onTick?.(newRemaining);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isActive, remaining, onComplete, onTick]);

  return {
    remaining,
    isActive,
    isComplete,
    start,
    stop,
    reset,
    formattedTime: remaining.toString()
  };
};
