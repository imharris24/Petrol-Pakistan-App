import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchLatestPrices, getCachedPrices, getLastSyncTime } from '@/services/fuelApi';
import type { FuelProduct } from '@/types/fuel';

const STALENESS_THRESHOLD_MS = 6 * 60 * 60 * 1000; // 6 hours

type UseFuelPricesResult = {
  products: FuelProduct[];
  lastSynced: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

function isStale(lastSync: string | null): boolean {
  if (!lastSync) return true;
  const elapsed = Date.now() - new Date(lastSync).getTime();
  return elapsed > STALENESS_THRESHOLD_MS;
}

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
      // Step 1: Read cache immediately for instant UI
      const cached = await getCachedPrices();
      const cachedSync = await getLastSyncTime();

      if (cached && mountedRef.current) {
        setProducts(cached);
        productsCountRef.current = cached.length;
        setLastSynced(cachedSync);

        // If cache is fresh enough, show it and skip network
        if (!isStale(cachedSync)) {
          setIsLoading(false);
          setIsRefreshing(false);
          return;
        }
      }

      // Step 2: Cache is stale or empty — fetch from network
      const fresh = await fetchLatestPrices();
      if (mountedRef.current) {
        setProducts(fresh);
        productsCountRef.current = fresh.length;
        setLastSynced(new Date().toISOString());
        setError(null);
      }
    } catch {
      if (mountedRef.current) {
        if (productsCountRef.current === 0) {
          setError('Unable to update prices. Please try again.');
        } else {
          setError('Showing cached data. Pull to refresh.');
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
