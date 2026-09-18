# Data Sources & API Integration

## API Overview

**Provider:** OilPrices.pk  
**Base URL:** `https://oilprices.pk/api/`  
**Authentication:** None required (no API key)  
**License:** CC BY 4.0 (attribution required)

## Endpoints

### Latest Prices

```
GET https://oilprices.pk/api/latest
```

Returns current OGRA-notified fuel prices for all products.

### Price History

```
GET https://oilprices.pk/api/price-history
```

**Query Parameters:**
- `product` - Petrol | Diesel | Kerosene | LPG
- `year` - e.g., 2026
- `limit` - Max records to return (default varies)
- `offset` - Pagination offset

**Examples:**
```
https://oilprices.pk/api/price-history?product=Petrol&year=2026&limit=100
https://oilprices.pk/api/price-history?product=Diesel&year=2026&limit=100
```

## Products

| Product | Unit | Notes |
|---------|------|-------|
| Petrol | Per litre | Motor Spirit 92 RON |
| Diesel | Per litre | High Speed Diesel |
| Kerosene | Per litre | |
| LPG | Per kg | NOT per litre |

**Important:** LPG must always display "per kg", never "per litre".

## API Response Handling

### Requirements for `services/fuelApi.ts`

1. Fetch latest data
2. Validate the response
3. Normalize into TypeScript types
4. Handle malformed data
5. Handle network errors
6. Handle missing products
7. Handle API downtime
8. Set sensible request timeout (never hang indefinitely)

### Normalized Internal Model

```typescript
type FuelProduct = {
  id: 'petrol' | 'diesel' | 'kerosene' | 'lpg';
  name: string;
  shortName: string;
  price: number;
  previousPrice?: number;
  change?: number;
  changePercent?: number;
  effectiveDate: string;
  unit: 'litre' | 'kg';
};
```

### Validation Before Rendering

- Confirm price is numeric
- Confirm date exists
- Confirm product is recognized
- Confirm unit is valid
- Reject obviously malformed records

### Utility Functions Needed

```typescript
normalizeLatestResponse()    // Transform API latest response
normalizeHistoryResponse()   // Transform API history response
calculateChange()            // Current - Previous
calculatePercentageChange()  // ((current - previous) / previous) * 100
calculateStats()             // Average, highest, lowest from dataset
```

## Price Calculations

### Change Calculation

Given records:
```
Sep 18 — 390.79 (current)
Sep 17 — 391.22 (previous)
Sep 16 — 384.34
```

```typescript
change = current - previous;        // 390.79 - 391.22 = -0.43
changePercent = ((current - previous) / previous) * 100;  // -0.11%
```

### Change Indicators

- `change < 0` → Downward indicator (green), e.g., `↓ Rs. 0.43`
- `change > 0` → Upward indicator (red), e.g., `↑ Rs. 3.47`
- `change === 0` → Neutral indicator (gray), e.g., `— No change`

### Edge Cases

- **Division by zero:** Handle safely when previous price is 0 or undefined
- **No previous record:** Show "Not enough data to calculate change"
- **Single history point:** Cannot calculate change
- **Empty history:** Show "History unavailable"

## Caching Strategy

### AsyncStorage Keys

```
fuel_latest              - Latest prices cache
fuel_history_petrol      - Petrol history cache
fuel_history_diesel      - Diesel history cache
fuel_history_kerosene    - Kerosene history cache
fuel_history_lpg         - LPG history cache
fuel_last_sync           - Timestamp of last successful fetch
```

### Cache Flow

1. App startup → Read cached data immediately
2. Render cached data (app feels fast)
3. Fetch latest data in background
4. Update UI when fresh data arrives
5. Update cache with new data
6. Store successful fetch timestamp

### Offline Behavior

- Show cached data when network unavailable
- Display "Showing last available data" with timestamp
- Provide "Try Again" button
- Never show blank screen

## Network Error Handling

Handle these scenarios:
- Airplane mode
- Request timeout
- Slow connection
- Malformed API response
- HTTP errors (4xx, 5xx)
- Empty response
- Missing fuel product in response
- Stale cached data

## Data Attribution

Required somewhere in the app (More/About screen):

```
Fuel prices shown in this app are based on publicly available OGRA-notified price data provided through OilPrices.pk.

FuelTrack is an independent application and is not affiliated with or endorsed by OGRA, the Government of Pakistan, or OilPrices.pk.

Actual retail prices may vary in circumstances where applicable.
```

Also include: `Fuel price data: OilPrices.pk`

## Timezone Handling

- Pakistan timezone: `Asia/Karachi`
- Display dates in Pakistani local time
- Use format: `18 Sep 2026` (not ISO format)
- Do not shift effective dates due to UTC conversion
