# Architecture & Project Structure

## Folder Structure

```
app/
  _layout.tsx          # Root layout with bottom tab navigation
  index.tsx            # Home screen
  history.tsx          # Price history screen
  stats.tsx            # Statistics screen
  more.tsx             # More/About screen
  privacy.tsx          # Privacy policy screen

components/
  FuelSection.tsx      # Fuel price card + mini trend chart
  ChangeIndicator.tsx  # Shared price-change badge (sign, colour, neutral case)
  MarketSummary.tsx    # Per-fuel change summary
  MiniChart.tsx        # Small SVG sparkline
  PriceChart.tsx       # Line chart for historical data
  UpdateBadge.tsx      # Shows effective date / last updated time
  OfflineBanner.tsx    # Offline status banner
  AdBanner.tsx         # AdMob banner wrapper
  LoadingSkeleton.tsx  # Skeleton placeholder during loading
  ErrorState.tsx       # Error message with retry button
  ErrorBoundary.tsx    # Catches unexpected render errors

services/
  fuelApi.ts           # API fetch, validation, normalization, caching

hooks/
  useFuelPrices.ts     # Hook for latest prices + per-fuel history
  useFuelHistory.ts    # Hook for historical data (cancellable, cached)
  useOffline.ts        # Network connectivity
  useAdMobInit.ts      # AdMob initialisation

utils/
  dateUtils.ts         # Date formatting, Pakistan timezone handling
  formatters.ts        # Currency, unit formatting

constants/
  theme.ts             # Colors, spacing, typography
  config.ts            # App config, API URLs, cache keys
  strings.ts           # User-facing copy

types/
  fuel.ts              # TypeScript types for all data models

assets/                # Images, fonts if needed
```

## Code Organization Principles

1. **Business logic outside UI components** - All calculations, API calls, and data transformations live in `services/`, `hooks/`, and `utils/`
2. **Reusable components** - Every component should be usable in multiple contexts
3. **Centralized theme** - All colors, spacing, typography in `constants/`
4. **TypeScript everywhere** - No `any` types unless absolutely unavoidable at API boundary
5. **No giant files** - If a file exceeds ~300 lines, consider splitting

## Data Flow

```
API (api2.autoones.com)
    ↓
services/fuelApi.ts (fetch, validate, normalize, cache)
    ↓
hooks/useFuelPrices.ts / useFuelHistory.ts (state management)
    ↓
components/* (render)
    ↓
app/* (screens compose components)
```

## Key Design Patterns

### Normalized Internal Model

API responses are normalized into our own types. UI never couples directly to API JSON structure.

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
```

### Caching Strategy

1. Read cached data immediately on startup
2. Render cached data
3. Fetch latest in background
4. Update UI when fresh data arrives
5. Update cache

Cache keys:
- `fuel_latest`
- `fuel_history_petrol`
- `fuel_history_diesel`
- `fuel_last_sync`

History is cached per fuel and always keeps the largest window fetched.
`getCachedHistory(fuel, limit)` returns the newest `limit` rows.

### Error Handling

- Never crash on API errors
- Show cached data if available
- Display user-friendly error messages
- Provide retry mechanism
- Log development information (not exposed to users)

### Responsive Design

- Use `useWindowDimensions()` for screen size
- Flexbox and percentage-based layouts
- Support 320px to 480px+ widths
- SafeAreaView for notch/Dynamic Island/status bars
- Platform-aware typography where necessary

## Ad Placement

**Home screen:**
```
Header → Today's prices → Ad Banner → Market Summary
```

**History screen:**
```
Chart → Ad Banner → History list
```

**Stats screen:**
```
Statistics → Ad Banner
```

Never place ads:
- Above the Petrol price
- Between Petrol and Diesel
- Inside price cards
- Over navigation
- Where accidental clicks could occur

## Build Order (Phases)

1. **Phase 1:** Expo setup, TypeScript, Expo Router, theme, navigation, folder architecture
2. **Phase 2:** API service, response normalization, caching, latest prices
3. **Phase 3:** Home screen, Petrol hero card, Diesel/Kerosene/LPG cards, change calculations
4. **Phase 4:** History screen, chart, date filters, history list
5. **Phase 5:** Stats screen, dynamic statistics
6. **Phase 6:** Loading states, error states, offline cache, pull-to-refresh
7. **Phase 7:** AdMob banner, test ads, production configuration
8. **Phase 8:** Responsive layouts, accessibility, animations, typography, spacing, performance
9. **Phase 9:** Testing and bug fixes
