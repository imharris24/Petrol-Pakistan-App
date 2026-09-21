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
      change: item.change_pkr != null ? Number(item.change_pkr) : undefined,
      changePercent:
        item.change_pkr != null && price > 0
          ? (Number(item.change_pkr) / (price - Number(item.change_pkr))) * 100
          : undefined,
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

  // Fetch previous prices from history for each fuel
  const enriched = await Promise.all(
    products.map(async (product) => {
      try {
        const history = await fetchHistory(product.id, 2);
        if (history.length >= 2) {
          product.previousPrice = history[1].price;
        }
      } catch {
        // History fetch failed, keep product without previousPrice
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
