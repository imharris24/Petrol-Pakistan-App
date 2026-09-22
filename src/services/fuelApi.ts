import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_ENDPOINTS, CACHE_KEYS, FUEL_META, REQUEST_TIMEOUT } from '@/constants/config';
import type { AutoOnesHistoryResponse, AutoOnesResponse, FuelHistoryRecord, FuelProduct } from '@/types/fuel';

function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  return Promise.race([
    fetch(url),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), timeoutMs)
    ),
  ]);
}

/**
 * Get the most recent revision dates (skipping duplicate-price days).
 * OGRA prices are step-functions: price stays flat for days/weeks, then jumps.
 * We only want the dates where the price actually changed.
 */
export function getRevisionDates(history: FuelHistoryRecord[]): FuelHistoryRecord[] {
  if (history.length === 0) return [];

  const revisions: FuelHistoryRecord[] = [history[0]];
  let lastPrice = history[0].price;

  for (let i = 1; i < history.length; i++) {
    if (history[i].price !== lastPrice) {
      revisions.push(history[i]);
      lastPrice = history[i].price;
    }
  }

  return revisions;
}

function normalizeLatestResponse(data: AutoOnesResponse): FuelProduct[] {
  if (!data.prices || !Array.isArray(data.prices)) {
    throw new Error('Invalid API response: missing prices array');
  }

  const products: FuelProduct[] = [];

  for (const item of data.prices) {
    const meta = FUEL_META[item.slug];
    if (!meta) continue;

    const price = Number(item.price_pkr);
    if (isNaN(price) || price <= 0) continue;

    products.push({
      id: meta.id as FuelProduct['id'],
      name: meta.name,
      shortName: meta.shortName,
      price,
      effectiveDate: item.effective_date,
      unit: meta.unit,
    });
  }

  if (products.length === 0) {
    throw new Error('No valid fuel products in response');
  }

  return products;
}

export async function fetchLatestPrices(): Promise<FuelProduct[]> {
  const response = await fetchWithTimeout(API_ENDPOINTS.latest, REQUEST_TIMEOUT);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: AutoOnesResponse = await response.json();
  const products = normalizeLatestResponse(data);

  // Fetch history for each fuel and enrich with revision-based change
  const enriched = await Promise.all(
    products.map(async (product) => {
      try {
        const history = await fetchHistory(product.id, 30);
        const revisions = getRevisionDates(history);

        if (revisions.length >= 1) {
          // Use history[0] price as source of truth (APIs can be out of sync)
          product.price = revisions[0].price;
          product.effectiveDate = revisions[0].date;
        }

        if (revisions.length >= 2) {
          product.previousPrice = revisions[1].price;
          product.change = product.price - revisions[1].price;
          product.changePercent =
            revisions[1].price > 0
              ? ((product.price - revisions[1].price) / revisions[1].price) * 100
              : undefined;
        }
      } catch {
        // History fetch failed, keep product without change data
      }
      return product;
    })
  );

  await AsyncStorage.setItem(CACHE_KEYS.latest, JSON.stringify(enriched));
  await AsyncStorage.setItem(CACHE_KEYS.lastSync, new Date().toISOString());

  return enriched;
}

export async function fetchHistory(
  fuel: string,
  limit = 30
): Promise<FuelHistoryRecord[]> {
  const url = `${API_ENDPOINTS.priceHistory}?fuel=${fuel}&view=daily&limit=${limit}`;
  const response = await fetchWithTimeout(url, REQUEST_TIMEOUT);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: AutoOnesHistoryResponse = await response.json();

  if (!data.rows || !Array.isArray(data.rows)) {
    return [];
  }

  return data.rows
    .map((row) => ({
      date: row.effective_date,
      price: parseFloat(row.price_pkr),
    }))
    .filter((record) => !isNaN(record.price));
}

export async function getCachedPrices(): Promise<FuelProduct[] | null> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEYS.latest);
    if (!cached) return null;
    return JSON.parse(cached) as FuelProduct[];
  } catch {
    return null;
  }
}

export async function getLastSyncTime(): Promise<string | null> {
  return AsyncStorage.getItem(CACHE_KEYS.lastSync);
}
