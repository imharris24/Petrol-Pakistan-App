import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  API_ENDPOINTS,
  CACHE_KEYS,
  FUEL_META,
  REQUEST_TIMEOUT,
  REVISION_LOOKBACK_LIMIT,
} from '@/constants/config';
import type {
  AutoOnesHistoryResponse,
  AutoOnesResponse,
  FuelHistoryRecord,
  FuelProduct,
} from '@/types/fuel';
import { isValidDateString } from '@/utils/dateUtils';

export type LatestPricesResult = {
  products: FuelProduct[];
  histories: Record<string, FuelHistoryRecord[]>;
};

type RawHistoryRow = {
  effective_date?: unknown;
  price_pkr?: unknown;
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  return fetch(url, { signal: controller.signal })
    .catch((error: unknown) => {
      if (timedOut) throw new Error('Request timed out');
      throw error;
    })
    .finally(() => {
      clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onExternalAbort);
    });
}

/**
 * Normalize raw history rows into a clean, deterministic list:
 * - rejects rows without a valid date or a positive numeric price
 * - rounds prices to 2 decimals so float noise cannot create fake revisions
 * - de-duplicates by date
 * - guarantees newest-first ordering (all consumers rely on this)
 */
function normalizeHistoryRows(rows: RawHistoryRow[]): FuelHistoryRecord[] {
  const byDate = new Map<string, FuelHistoryRecord>();

  for (const row of rows) {
    if (!isValidDateString(row.effective_date)) continue;

    const price =
      typeof row.price_pkr === 'number'
        ? row.price_pkr
        : Number.parseFloat(String(row.price_pkr));

    if (!Number.isFinite(price) || price <= 0) continue;

    const date = row.effective_date.slice(0, 10);
    if (!byDate.has(date)) {
      byDate.set(date, { date, price: round2(price) });
    }
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0
  );
}

/**
 * Get the most recent revision dates (skipping duplicate-price days).
 * OGRA prices are step-functions: price stays flat for days/weeks, then jumps.
 * We only want the dates where the price actually changed.
 *
 * History must be newest-first.
 */
export function getRevisionDates(history: FuelHistoryRecord[]): FuelHistoryRecord[] {
  if (history.length === 0) return [];

  const revisions: FuelHistoryRecord[] = [history[0]];
  let lastPrice = round2(history[0].price);

  for (let i = 1; i < history.length; i++) {
    const price = round2(history[i].price);
    if (price !== lastPrice) {
      revisions.push(history[i]);
      lastPrice = price;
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

    if (!isValidDateString(item.effective_date)) continue;

    const price = Number(item.price_pkr);
    if (!Number.isFinite(price) || price <= 0) continue;

    const apiChange = item.change_pkr != null ? Number(item.change_pkr) : undefined;
    const hasApiChange = apiChange != null && Number.isFinite(apiChange);
    const fallbackPreviousPrice =
      hasApiChange && price - apiChange > 0 ? round2(price - apiChange) : undefined;
    const hasFallback = fallbackPreviousPrice != null;

    products.push({
      id: meta.id as FuelProduct['id'],
      name: meta.name,
      shortName: meta.shortName,
      price: round2(price),
      // Day-over-day fallback used only if the history request fails.
      previousPrice: fallbackPreviousPrice,
      change: hasFallback ? round2(apiChange!) : undefined,
      changePercent:
        hasFallback && fallbackPreviousPrice > 0
          ? round2((apiChange! / fallbackPreviousPrice) * 100)
          : undefined,
      effectiveDate: item.effective_date.slice(0, 10),
      unit: meta.unit,
    });
  }

  if (products.length === 0) {
    throw new Error('No valid fuel products in response');
  }

  return products;
}

export async function fetchLatestPrices(): Promise<LatestPricesResult> {
  const response = await fetchWithTimeout(API_ENDPOINTS.latest, REQUEST_TIMEOUT);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: AutoOnesResponse = await response.json();
  const products = normalizeLatestResponse(data);
  const histories: Record<string, FuelHistoryRecord[]> = {};

  // Fetch a long history window per fuel so the previous revision is found
  // even when the price has been flat for more than a month.
  const enriched = await Promise.all(
    products.map(async (product) => {
      try {
        const history = await fetchHistory(product.id, REVISION_LOOKBACK_LIMIT);
        histories[product.id] = history;

        if (history.length === 0) return product;

        const newestRow = history[0];
        let currentPrice = product.price;
        let currentDate = product.effectiveDate;

        // Prefer whichever source has the newest effective date. Ties favour
        // the /fuel-prices endpoint. This prevents a lagging history feed from
        // replacing a newer current price (and vice versa).
        if (newestRow.date > currentDate) {
          currentPrice = newestRow.price;
          currentDate = newestRow.date;
          product.price = round2(currentPrice);
          product.effectiveDate = currentDate;
        }

        // The previous price must be strictly older than the current
        // effective date and different from the current price.
        const previousRow = history.find(
          (row) => row.date < currentDate && round2(row.price) !== round2(currentPrice)
        );

        if (previousRow) {
          const change = round2(currentPrice - previousRow.price);
          product.previousPrice = previousRow.price;
          product.change = change;
          product.changePercent =
            previousRow.price > 0
              ? round2((change / previousRow.price) * 100)
              : undefined;
        } else {
          // No earlier distinct revision exists in the lookback window.
          // Do not present the day-over-day API fallback as a revision change.
          product.previousPrice = undefined;
          product.change = undefined;
          product.changePercent = undefined;
        }
      } catch {
        // History fetch failed: keep the day-over-day API fallback (if any).
        histories[product.id] = [];
      }

      return product;
    })
  );

  await AsyncStorage.setItem(CACHE_KEYS.latest, JSON.stringify(enriched));
  await AsyncStorage.setItem(CACHE_KEYS.lastSync, new Date().toISOString());

  return { products: enriched, histories };
}

function historyCacheKey(fuel: string): string {
  return `${CACHE_KEYS.historyPrefix}${fuel}`;
}

async function readCachedHistory(fuel: string): Promise<FuelHistoryRecord[]> {
  try {
    const cached = await AsyncStorage.getItem(historyCacheKey(fuel));
    if (!cached) return [];

    const parsed: unknown = JSON.parse(cached);
    if (!Array.isArray(parsed)) return [];

    return normalizeHistoryRows(parsed as RawHistoryRow[]);
  } catch {
    return [];
  }
}

async function writeCachedHistory(
  fuel: string,
  records: FuelHistoryRecord[]
): Promise<void> {
  try {
    const existing = await readCachedHistory(fuel);
    // Never shrink a larger cached window with a smaller one.
    if (records.length >= existing.length) {
      await AsyncStorage.setItem(historyCacheKey(fuel), JSON.stringify(records));
    }
  } catch {
    // Cache writes are best-effort.
  }
}

export async function fetchHistory(
  fuel: string,
  limit = 30,
  signal?: AbortSignal
): Promise<FuelHistoryRecord[]> {
  const url = `${API_ENDPOINTS.priceHistory}?fuel=${encodeURIComponent(fuel)}&view=daily&limit=${limit}`;
  const response = await fetchWithTimeout(url, REQUEST_TIMEOUT, signal);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: AutoOnesHistoryResponse = await response.json();

  if (!data.rows || !Array.isArray(data.rows)) {
    return [];
  }

  const records = normalizeHistoryRows(data.rows as RawHistoryRow[]);
  await writeCachedHistory(fuel, records);

  return records.slice(0, limit);
}

export async function getCachedHistory(
  fuel: string,
  limit = 30
): Promise<FuelHistoryRecord[]> {
  const records = await readCachedHistory(fuel);
  return records.slice(0, limit);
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
