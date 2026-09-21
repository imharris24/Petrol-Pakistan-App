import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchHistory } from '@/services/fuelApi';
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

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchHistory(fuel, limit);
      if (mountedRef.current) {
        setHistory(data);
      }
    } catch {
      if (mountedRef.current) {
        setError('Could not load price history');
      }
    } finally {
      if (mountedRef.current) {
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
    };
  }, [loadHistory]);

  return {
    history,
    isLoading,
    error,
    refresh: loadHistory,
  };
}
