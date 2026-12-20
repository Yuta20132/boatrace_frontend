import { useEffect, useState } from 'react';
import { deadlineReached } from '../features/analysis/analysisPoll';

export function useDeadlineReached(
  closingAtUtc: string | null | undefined,
): boolean {
  const [, setTick] = useState(0);
  const closed = deadlineReached(closingAtUtc);

  useEffect(() => {
    if (!closingAtUtc) {
      return;
    }
    const remainingMs = Date.parse(closingAtUtc) - Date.now();
    if (!Number.isFinite(remainingMs) || remainingMs <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      setTick((value) => value + 1);
    }, remainingMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [closingAtUtc]);

  return closed;
}
