export const API_BASE_URL = 'https://api2.autoones.com/api';

export const API_ENDPOINTS = {
  latest: `${API_BASE_URL}/fuel-prices`,
  priceHistory: `${API_BASE_URL}/fuel-prices/history`,
} as const;

export const CACHE_KEYS = {
  latest: 'fuel_latest',
  lastSync: 'fuel_last_sync',
  historyPrefix: 'fuel_history_',
} as const;

export const REQUEST_TIMEOUT = 10000;

/**
 * How far back to look when finding the previous price revision.
 * OGRA prices are step functions and can stay flat for weeks, so this must be
 * much larger than the 7/30-day windows used for charts.
 */
export const REVISION_LOOKBACK_LIMIT = 180;

export const FUEL_META: Record<
  string,
  { id: string; name: string; shortName: string; unit: 'litre' | 'kg'; color: string }
> = {
  petrol: { id: 'petrol', name: 'Petrol', shortName: 'PETROL', unit: 'litre', color: '#F59E0B' },
  diesel: { id: 'diesel', name: 'Diesel', shortName: 'DIESEL', unit: 'litre', color: '#2563EB' },
} as const;
