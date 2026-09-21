import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchLatestPrices, getCachedPrices, getLastSyncTime } from '@/services/fuelApi';
import type { FuelProduct } from '@/types/fuel';

type UseFuelPricesResult = {
  products: FuelProduct[];
  lastSynced: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useFuelPrices(): UseFuelPricesResult {
  const [products, setProducts] = useState<FuelProduct[]>([]);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const productsCountRef = useRef(0);

  const loadPrices = useCallback(async (isInitial = false) => {
    if (isInitial) setIsLoading(true);
    else setIsRefreshing(true);

    setError(null);

    try {
      const cached = await getCachedPrices();
      if (cached && mountedRef.current) {
        setProducts(cached);
        productsCountRef.current = cached.length;
        setLastSynced(await getLastSyncTime());
      }

      const fresh = await fetchLatestPrices();
      if (mountedRef.current) {
        setProducts(fresh);
        productsCountRef.current = fresh.length;
        setLastSynced(new Date().toISOString());
      }
    } catch {
      if (mountedRef.current) {
        if (productsCountRef.current === 0) {
          setError('Unable to update prices. Please try again.');
        } else {
          setError('Showing last available data');
        }
      }
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPrices(true);
    return () => {
      mountedRef.current = false;
    };
  }, [loadPrices]);

  return {
    products,
    lastSynced,
    isLoading,
    isRefreshing,
    error,
    refresh: () => loadPrices(false),
  };
}
