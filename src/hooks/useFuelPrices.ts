import { useCallback, useEffect, useRef, useState } from 'react';

import { REVISION_LOOKBACK_LIMIT } from '@/constants/config';
import {
  fetchLatestPrices,
  getCachedHistory,
  getCachedPrices,
  getLastSyncTime,
} from '@/services/fuelApi';
import type { FuelHistoryRecord, FuelProduct } from '@/types/fuel';

const STALENESS_THRESHOLD_MS = 60 * 60 * 1000; // 1 hour

type UseFuelPricesResult = {
  products: FuelProduct[];
  histories: Record<string, FuelHistoryRecord[]>;
  lastSynced: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

function isStale(lastSync: string | null): boolean {
  if (!lastSync) return true;
  const timestamp = new Date(lastSync).getTime();
  if (!Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > STALENESS_THRESHOLD_MS;
}

async function loadCachedHistories(
  products: FuelProduct[]
): Promise<Record<string, FuelHistoryRecord[]>> {
  const entries = await Promise.all(
    products.map(async (product) => {
      const history = await getCachedHistory(product.id, REVISION_LOOKBACK_LIMIT);
      return [product.id, history] as const;
    })
  );

  const result: Record<string, FuelHistoryRecord[]> = {};
  for (const [id, history] of entries) {
    result[id] = history;
  }
  return result;
}

export function useFuelPrices(): UseFuelPricesResult {
  const [products, setProducts] = useState<FuelProduct[]>([]);
  const [histories, setHistories] = useState<Record<string, FuelHistoryRecord[]>>({});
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

    let hasCached = false;
    let cacheIsFresh = false;

    try {
      // Step 1: read the cache immediately so the UI can render instantly.
      const cached = await getCachedPrices();
      const cachedSync = await getLastSyncTime();

      if (cached && cached.length > 0) {
        hasCached = true;
        cacheIsFresh = !isStale(cachedSync);

        if (mountedRef.current) {
          setProducts(cached);
          productsCountRef.current = cached.length;
          setLastSynced(cachedSync);
          setIsLoading(false);
        }

        const cachedHistories = await loadCachedHistories(cached);
        if (mountedRef.current) {
          setHistories(cachedHistories);
        }
      }

      // Step 2: always revalidate in the background. Even a "fresh" cache can
      // be out of date (prices can change within the hour), so we never skip
      // the network entirely. If the cache is fresh a failure is silent.
      const fresh = await fetchLatestPrices();
      if (mountedRef.current) {
        setProducts(fresh.products);
        setHistories(fresh.histories);
        productsCountRef.current = fresh.products.length;
        setLastSynced(new Date().toISOString());
        setError(null);
      }
    } catch {
      if (mountedRef.current) {
        if (!hasCached) {
          setError('Unable to update prices. Please try again.');
        } else if (!cacheIsFresh) {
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
    histories,
    lastSynced,
    isLoading,
    isRefreshing,
    error,
    refresh: () => loadPrices(false),
  };
}
