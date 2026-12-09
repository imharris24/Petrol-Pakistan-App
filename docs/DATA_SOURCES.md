# Data Sources & API Integration

## API Overview

**Provider:** autoones.com
**Base URL:** `https://api2.autoones.com/api`
**Authentication:** None required (no API key)
**Data:** OGRA-notified fuel prices for Pakistan

All API access is centralised in `src/services/fuelApi.ts`. Components never talk to
the network directly.

## Endpoints

### Latest Prices

```
GET https://api2.autoones.com/api/fuel-prices
```

Returns the current OGRA-notified price for every supported product.

Example response:

```json
{
  "source": "OGRA notified prices, Government of Pakistan",
  "unit": "PKR per litre",
  "provider": "autoones.com",
  "prices": [
    {
      "fuel": "Petrol",
      "slug": "petrol",
      "price_pkr": 386.3,
      "change_pkr": 0,
      "effective_date": "2026-10-19",
      "price_updated_at": "2026-10-17 00:00:04"
    },
    {
      "fuel": "Diesel",
      "slug": "diesel",
      "price_pkr": 396.96,
      "change_pkr": 0,
      "effective_date": "2026-10-19",
      "price_updated_at": "2026-10-16 06:00:05"
    }
  ]
}
```

### Price History

```
GET https://api2.autoones.com/api/fuel-prices/history?fuel=petrol&view=daily&limit=30
```

**Query parameters:**

- `fuel` — `petrol` | `diesel` (the `slug` field)
- `view` — `daily`
- `limit` — maximum number of rows to return

Example response (newest first):

```json
{
  "fuel": "Petrol",
  "slug": "petrol",
  "view": "daily",
  "unit": "PKR per litre",
  "provider": "autoones.com",
  "rows": [
    { "effective_date": "2026-10-19", "price_pkr": "386.30", "change_pkr": "0.00", "source": "ogra" },
    { "effective_date": "2026-10-18", "price_pkr": "386.30", "change_pkr": "0.00", "source": "ogra" },
    { "effective_date": "2026-10-17", "price_pkr": "386.30", "change_pkr": "-7.56", "source": "ogra" }
  ]
}
```

Notes:

- `price_pkr` is a **string** in history and a **number** in the latest response.
- Rows are returned newest-first, but the app still sorts and de-duplicates them
  defensively.
- Daily history is not calendar-dense: weekends/holidays may be omitted.

## Products

| Product | Slug | Unit |
|---------|------|------|
| Petrol | `petrol` | Per litre |
| Diesel | `diesel` | Per litre |

`FUEL_META` in `src/constants/config.ts` is the single mapping between API slugs
and the app's normalized model. Unknown slugs are ignored.

## API Response Handling

`src/services/fuelApi.ts` is responsible for:

1. Fetching the latest data and per-fuel history.
2. Validating the response shape.
3. Rejecting records with a missing/invalid `effective_date`.
4. Rejecting non-numeric or non-positive prices.
5. Rounding prices to 2 decimals.
6. Sorting history newest-first and de-duplicating by date.
7. Normalizing into the internal TypeScript types.
8. Handling network errors, timeouts (10 s, with `AbortController`) and HTTP errors.
9. Caching successful results for offline use.

### Normalized Internal Model

```typescript
type FuelProduct = {
  id: 'petrol' | 'diesel';
  name: string;
  shortName: string;
  price: number;
  previousPrice?: number;
  change?: number;
  changePercent?: number;
  effectiveDate: string; // YYYY-MM-DD
  unit: 'litre' | 'kg';
};

type FuelHistoryRecord = {
  date: string;   // YYYY-MM-DD
  price: number;  // rounded to 2 decimals
};
```

### Validation Before Rendering

- Price is a finite number greater than zero.
- `effective_date` is a real calendar date.
- Product slug is recognized (`petrol` / `diesel`).
- History rows are sorted newest-first and unique by date.
- Invalid records are skipped rather than rendered as `Invalid Date`.

## Price Calculations

OGRA prices are **step functions**: the price stays flat for days or weeks and then
changes. The app therefore shows change **since the previous revision**, not the
provider's day-over-day `change_pkr` (which is `0` on every flat day).

`fetchLatestPrices()` looks back `REVISION_LOOKBACK_LIMIT` (180 days) to find the
previous distinct price. This avoids showing "No change" when the last revision was
more than 30 days ago.

The provider's `change_pkr` is used **only as a fallback** when the history request
fails.

### Change Calculation

```typescript
change = currentPrice - previousRevisionPrice;
changePercent = previousRevisionPrice > 0
  ? (change / previousRevisionPrice) * 100
  : undefined;
```

### Change Indicators

- `change < 0` → downward indicator (green), e.g. `↓ Rs. 0.43`
- `change > 0` → upward indicator (red), e.g. `↑ Rs. 3.47`
- `change === 0` → neutral indicator (gray), e.g. `— No change`

All change rendering goes through `src/components/ChangeIndicator.tsx` so the sign,
colour, icon and neutral case stay consistent.

### Edge Cases

- **Division by zero:** guarded; percent change is omitted when the previous price is 0.
- **No earlier revision:** "No change" / `—` is shown.
- **Single history point:** change cannot be calculated.
- **Empty history:** chart shows "No trend"; list shows "No history data available".

## Caching Strategy

### AsyncStorage Keys

```
fuel_latest              - Latest enriched products cache
fuel_history_<slug>      - Raw daily history cache per fuel (petrol/diesel)
fuel_last_sync           - Timestamp of last successful fetch
```

The history cache always keeps the largest window fetched so a smaller request
never shrinks it. `getCachedHistory(fuel, limit)` returns the newest `limit` rows.

### Cache Flow

1. App startup → read cached products and history immediately.
2. Render cached data.
3. Always revalidate in the background (even if the cache is under an hour old).
4. Update the UI and caches when fresh data arrives.
5. If revalidation fails and the cache is fresh, fail silently; otherwise show
   "Showing cached data. Pull to refresh."

### Offline Behavior

- Home, History and Stats all fall back to cached data.
- Show the effective date (not just the fetch time) in the Home header badge.
- Provide pull-to-refresh on the Home screen.
- Never show a blank screen when cached data exists.

## Network Error Handling

Handle these scenarios:

- Airplane mode / offline
- Request timeout (aborted after 10 seconds)
- Slow connection
- Malformed API response
- HTTP errors (4xx, 5xx)
- Empty response
- Missing fuel product in response
- Stale cached data

## Data Attribution

Required somewhere in the app (More/About screen):

```
Fuel prices shown in this app are based on publicly available OGRA-notified price data provided through autoones.com.

Petrol Pakistan is an independent application and is not affiliated with or endorsed by OGRA, the Government of Pakistan, or autoones.com.

Actual retail prices may vary in circumstances where applicable.
```

Also include: `Fuel price data: autoones.com`

## Timezone Handling

- Pakistan timezone: `Asia/Karachi` (UTC+5, no daylight saving).
- API dates are date-only strings (`YYYY-MM-DD`) and are treated as Pakistan
  calendar dates — they are never shifted through UTC conversion.
- Dates are formatted manually from the ISO parts in `src/utils/dateUtils.ts`
  rather than relying on `Intl`/`toLocaleDateString` with a `timeZone` option,
  which is unreliable on Hermes builds without full ICU.
- Display format: `18 Sep 2026`.
