import { useCallback, useEffect, useRef, useState } from 'react';

import { APP_STRINGS } from '@/constants/strings';
import { fetchHistory, getCachedHistory } from '@/services/fuelApi';
import type { FuelHistoryRecord } from '@/types/fuel';

type UseFuelHistoryResult = {
  history: FuelHistoryRecord[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useFuelHistory(fuel: string, limit = 30): UseFuelHistoryResult {
  const [history, setHistory] = useState<FuelHistoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  const loadHistory = useCallback(async () => {
    // Cancel any in-flight request so a slow response for a previous
    // fuel/range cannot overwrite the current one.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const cached = await getCachedHistory(fuel, limit);

    if (!mountedRef.current || controller.signal.aborted) return;

    if (cached.length > 0) {
      setHistory(cached);
      setIsLoading(false);
    } else {
      // Clear the previous fuel's rows so they cannot be shown while the new
      // request is in flight.
      setHistory([]);
      setIsLoading(true);
    }

    setError(null);

    try {
      const data = await fetchHistory(fuel, limit, controller.signal);
      if (!controller.signal.aborted && mountedRef.current) {
        setHistory(data);
        setError(null);
      }
    } catch {
      if (!controller.signal.aborted && mountedRef.current) {
        if (cached.length === 0) {
          setError(APP_STRINGS.errors.historyLoad);
        } else {
          setError(APP_STRINGS.errors.cachedHistory);
        }
      }
    } finally {
      if (!controller.signal.aborted && mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [fuel, limit]);

  useEffect(() => {
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadHistory();
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, [loadHistory]);

  return {
    history,
    isLoading,
    error,
    refresh: loadHistory,
  };
}
