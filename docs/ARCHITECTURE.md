# Architecture & Project Structure

## Folder Structure

```
app/
  _layout.tsx          # Root layout with bottom tab navigation
  index.tsx            # Home screen
  history.tsx          # Price history screen
  stats.tsx            # Statistics screen
  settings.tsx         # More/Settings screen

components/
  FuelCard.tsx         # Hero card for Petrol (large)
  MiniPriceCard.tsx    # Smaller cards for Diesel/Kerosene/LPG
  PriceChart.tsx       # Line chart for historical data
  StatCard.tsx         # Single statistic display card
  SectionHeader.tsx    # Reusable section title component
  UpdateBadge.tsx      # Shows last updated time
  AdBanner.tsx         # AdMob banner wrapper
  LoadingSkeleton.tsx  # Skeleton placeholder during loading
  ErrorState.tsx       # Error message with retry button
  EmptyState.tsx       # Empty/no-data state display

services/
  fuelApi.ts           # API fetch, validation, normalization

hooks/
  useFuelPrices.ts     # Hook for latest prices
  useFuelHistory.ts    # Hook for historical data

utils/
  priceCalculations.ts # Change, percentage, stats calculations
  dateUtils.ts         # Date formatting, timezone handling
  formatters.ts        # Currency, number formatting

constants/
  colors.ts            # Color palette constants
  config.ts            # App config, ad unit IDs, API URLs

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
API (oilprices.pk)
    ↓
services/fuelApi.ts (fetch, validate, normalize)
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
- `fuel_history_kerosene`
- `fuel_history_lpg`
- `fuel_last_sync`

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
