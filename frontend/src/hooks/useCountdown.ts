import { useState, useEffect } from 'react';
import { getRemainingSeconds } from '../utils/date';

export function useCountdown(targetDate: string | null) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(0);
      return;
    }

    const updateTimer = () => {
      const remaining = getRemainingSeconds(targetDate);
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}


