# API Implementation Issues

**Date:** 2026-10-19
**Scope:** `src/services/fuelApi.ts`, `src/hooks/useFuelPrices.ts`, `src/hooks/useFuelHistory.ts`,
`src/app/index.tsx`, `src/app/history.tsx`, `src/app/stats.tsx`, `src/components/*`,
`src/utils/dateUtils.ts`, `src/constants/config.ts`
**Symptom being investigated:** The app sometimes displays incorrect/stale fuel data.

The live provider (`https://api2.autoones.com/api`) was queried during this review. The observations
below are grounded in the actual responses and the current source.

---

## Summary

| # | Severity | Issue | Primary file(s) |
|---|----------|-------|-----------------|
| 1 | High | 30-day history window can miss the previous price revision → "No change" shown incorrectly | `fuelApi.ts` |
| 2 | High | Current price is overwritten from history, which can lag the latest endpoint | `fuelApi.ts` |
| 3 | High | Provider's `change_pkr` is ignored; revision-based change is shown as if it were daily | `fuelApi.ts`, `FuelSection.tsx` |
| 4 | High | `effective_date` is never validated → "Invalid Date" can be rendered | `fuelApi.ts`, `dateUtils.ts` |
| 5 | High | History is assumed newest-first with no sort/dedupe; duplicates break list keys | `fuelApi.ts`, `history.tsx` |
| 6 | Medium | `useFuelHistory` has no request cancellation → stale response can overwrite newer data | `useFuelHistory.ts` |
| 7 | Medium | History is never cached; History/Stats show errors offline while Home shows cache | `fuelApi.ts`, `useFuelHistory.ts` |
| 8 | Medium | Cache freshness check silently serves stale data; badge shows fetch time, not effective date | `useFuelPrices.ts`, `UpdateBadge.tsx` |
| 9 | Medium | Stats "Avg. daily movement" is actually average change per revision | `stats.tsx` |
| 10 | Medium | `totalChangePercent` has no zero-denominator guard → `Infinity%`/`NaN` | `stats.tsx` |
| 11 | Medium | Inconsistent "no change" rendering across cards | `FuelCard.tsx`, `PriceCard.tsx`, `MiniPriceCard.tsx` |
| 12 | Medium | `fetchWithTimeout` does not abort the request → unhandled rejection after timeout | `fuelApi.ts` |
| 13 | Low | No pull-to-refresh wired up, yet the error message says "Pull to refresh" | `index.tsx` |
| 14 | Low | Redundant history requests between `fetchLatestPrices` and the Home screen | `fuelApi.ts`, `index.tsx` |
| 15 | Low | Docs describe a different API/params than the implementation | `docs/DATA_SOURCES.md`, `config.ts` |
| 16 | Low | `getRevisionDates` compares floats with `!==` (no precision normalization) | `fuelApi.ts` |
| 17 | Low | History "RECORDS" count is the revision count, not the record count | `history.tsx` |
| 18 | Low | `Intl`/`timeZone` support risk on Hermes for date formatting | `dateUtils.ts` |
| 19 | Info | Dead/unused components and helpers; `MarketSummary` documented but not rendered | multiple |

---

## High severity

### 1. 30-day history window can miss the previous price revision

`fetchLatestPrices` fetches only 30 days of history and derives the "previous price" from the first
price change found in that window:

```ts
// src/services/fuelApi.ts:81-97
const history = await fetchHistory(product.id, 30);
const revisions = getRevisionDates(history);
...
if (revisions.length >= 2) {
  product.previousPrice = revisions[1].price;
  product.change = product.price - revisions[1].price;
  ...
}
```

OGRA prices are step functions and frequently stay flat for **more than 30 days**. When that happens,
`getRevisionDates` returns a single revision, `revisions.length >= 2` is false, and `previousPrice`,
`change`, and `changePercent` remain `undefined`.

**Result:** the Home card shows **"No change"** and **"Previous —"** even though the price did change
weeks ago. The Stats screen's "overall" change and average also become `0` for the same reason.

**Fix:** request a larger window (e.g. 90–180 days) or paginate until a price different from the current
one is found. Do not tie the previous-revision lookup to the 30-day display window.

---

### 2. Current price is overwritten from history (history can lag the latest endpoint)

```ts
// src/services/fuelApi.ts:84-88
if (revisions.length >= 1) {
  // Use history[0] price as source of truth (APIs can be out of sync)
  product.price = revisions[0].price;
  product.effectiveDate = revisions[0].date;
}
```

The `/fuel-prices` endpoint is discarded in favour of the newest row from `/fuel-prices/history`.
The comment assumes history is authoritative, but history is equally likely to be the stale one (e.g.
provider cache, partial backfill, or a temporarily unavailable history endpoint).

**Result:** if history lags, the app displays an **older price as the current price**, and the card's
effective date regresses.

**Fix:** prefer the `/fuel-prices` value for the current price and effective date; use history only to
compute the change. If you must cross-check, pick the row with the newest date and prefer the latest
endpoint when dates are equal.

---

### 3. Provider's `change_pkr` is ignored; revision-based change is presented as daily change

The provider returns a day-over-day `change_pkr` on the latest endpoint:

```json
{ "slug": "petrol", "price_pkr": 386.3, "change_pkr": 0, "effective_date": "2026-10-19" }
```

`normalizeLatestResponse` no longer reads it (it was removed in commit `6001993`), and the app shows
change vs the previous **revision** instead. On 2026-10-19 the provider reports `0`, while the app shows
`-7.56` (the change from 2026-10-16). The Home card does not state "since last revision" — only the
accessibility label does.

**Result:** the number shown can differ from the provider's own figure and from what the user expects
as "today's change".

**Fix:** either use the provider's `change_pkr` for the daily figure, or label the revision-based value
clearly (e.g. "since last revision") in the visible UI.

---

### 4. `effective_date` is never validated → "Invalid Date" can be rendered

```ts
// src/services/fuelApi.ts:55
effectiveDate: item.effective_date,
```

There is no check that `item.effective_date` is a non-empty, parseable date. `formatDate` then does
`new Date(dateString)`:

```ts
// src/utils/dateUtils.ts:3-11
const date = new Date(dateString);
return date.toLocaleDateString('en-PK', { ... timeZone: PAKISTAN_TIMEZONE });
```

An empty/invalid value yields `Invalid Date` in the UI. The same applies to `fetchHistory`
(`row.effective_date` is used unvalidated). `docs/DATA_SOURCES.md` explicitly requires confirming the
date exists before rendering.

**Fix:** validate the date in the normalizer (e.g. `Number.isFinite(new Date(value).getTime())`) and
skip/flag records with invalid dates.

---

### 5. History ordering is assumed, not enforced; duplicate dates break list keys

`fetchHistory` returns `data.rows` as-is, and every consumer assumes **descending** order:

- `getRevisionDates` treats `history[0]` as the newest.
- `SimpleChart` reverses the array to plot oldest→newest.
- `FuelSection` does `history.slice(0, 7).reverse()`.

If the provider ever returns ascending rows (or a different `view`), every price, change, and chart is
wrong. In addition, duplicate dates are not removed, and `history.tsx` uses the date as a React key:

```tsx
// src/app/history.tsx:157
keyExtractor={(item) => item.date}
```

Duplicate dates cause React key collisions and mis-rendering.

**Fix:** in `fetchHistory`, sort by `effective_date` descending and dedupe by date before returning.

---

## Medium severity

### 6. `useFuelHistory` has no request cancellation (stale-response race)

```ts
// src/hooks/useFuelHistory.ts:19-37
const loadHistory = useCallback(async () => {
  setIsLoading(true);
  ...
  const data = await fetchHistory(fuel, limit);
  if (mountedRef.current) setHistory(data);
}, [fuel, limit]);
```

`mountedRef` only guards unmount, not a **stale request**. Switching fuel or date range quickly can let
an older response resolve after the newer one and overwrite state, showing the wrong fuel's history.

**Fix:** use an `AbortController` (or a monotonically increasing request id) and ignore responses that
are no longer current.

---

### 7. History is never cached; History/Stats fail offline while Home works

`CACHE_KEYS.historyPrefix` is defined but never used. `useFuelHistory` always hits the network, so when
offline the History and Stats screens show an error, while Home shows cached data. This contradicts the
documented offline behaviour ("Never show blank screen") and the privacy policy's claim that history is
stored locally.

**Fix:** cache history per fuel/range and serve it from cache when the network is unavailable.

---

### 8. Cache freshness check silently serves stale data; badge shows fetch time, not effective date

```ts
// src/hooks/useFuelPrices.ts:49-53
if (!isStale(cachedSync)) {
  setIsLoading(false);
  setIsRefreshing(false);
  return; // no network attempt at all
}
```

If `lastSync` is under 6 hours old, no request is made. If the provider updated prices within that
window (or the cache was written during an outage), the user sees old data with no indication. Also,
`lastSynced` is the **fetch time**, not the data's `effectiveDate`, so `UpdateBadge` can read
"Updated just now" for data that is days old.

**Fix:** surface the effective date in the badge, and consider a shorter threshold or background
revalidation.

---

### 9. Stats "Avg. daily movement" is not a daily average

```ts
// src/app/stats.tsx:50-59
const revisionChanges: number[] = [];
for (let i = 0; i < prices.length - 1; i++) {
  const diff = Math.abs(prices[i] - prices[i + 1]);
  if (diff > 0) revisionChanges.push(diff);
}
const avgDailyChange = revisionChanges.length > 0
  ? revisionChanges.reduce((a, b) => a + b, 0) / revisionChanges.length
  : 0;
```

This is the average absolute change **per revision**, divided by the number of revisions, not by days.
The label "Avg. daily movement" is therefore misleading.

**Fix:** compute per-day, or relabel to "Avg. change per revision".

---

### 10. `totalChangePercent` has no zero-denominator guard

```ts
// src/app/stats.tsx:44
const totalChangePercent = (totalChange / firstRecorded.price) * 100;
```

If `firstRecorded.price` is `0`, the UI renders `Infinity%` or `NaN%`. The same pattern should be
audited wherever a price is used as a divisor.

**Fix:** guard the denominator and fall back to `0`/`undefined`.

---

### 11. Inconsistent "no change" rendering across cards

- `FuelSection` shows **"No change"** when `change === 0 && previousPrice != null`.
- `FuelCard` (`ChangeIndicator`) shows a **"Rs. 0.00 / 0.00%"** badge in that case.
- `PriceCard` / `MiniPriceCard` show a badge too, and `PriceCard` even renders an **up (red) arrow**
  when `change === 0` because `isDecrease = (product.change ?? 0) < 0`.

Same data, three different presentations.

**Fix:** centralise the change-badge logic (sign, colour, icon, neutral case) in one shared component.

---

### 12. `fetchWithTimeout` does not abort the request

```ts
// src/services/fuelApi.ts:6-13
function fetchWithTimeout(url, timeoutMs) {
  return Promise.race([
    fetch(url),
    new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), timeoutMs)),
  ]);
}
```

On timeout the `fetch` is not aborted. When it later rejects, it becomes an unhandled promise
rejection, and the request keeps consuming bandwidth.

**Fix:** use an `AbortController` and abort on timeout; also clear the timer.

---

## Low severity

### 13. No pull-to-refresh, yet the error message says "Pull to refresh"

`index.tsx` defines `handleRefresh`/`refresh` but the `ScrollView` has no `RefreshControl`. The cached
error text says "Showing cached data. Pull to refresh." with nothing to pull.

**Fix:** wire `RefreshControl` to `refresh`, or change the copy.

---

### 14. Redundant history requests

`fetchLatestPrices` fetches 30-day history per fuel internally, while `index.tsx` also calls
`useFuelHistory('petrol', 7)` and `useFuelHistory('diesel', 7)`. The Home screen could reuse the
enriched data already fetched by `fetchLatestPrices`.

**Fix:** expose the enriched history (or a shared cache) and avoid duplicate requests.

---

### 15. Docs describe a different API than the implementation

`docs/DATA_SOURCES.md` documents `https://oilprices.pk/api/` with `product=Petrol` and
kerosene/LPG products. The code uses `https://api2.autoones.com/api` with `fuel=petrol` and only
petrol/diesel. The two endpoints return different shapes:

```
oilprices.pk/api/latest → { effectiveDate, products: [{ product, pricePkr, unit }] }
api2.autoones.com/api/fuel-prices → { prices: [{ slug, price_pkr, change_pkr, effective_date }] }
```

The code matches `autoones.com`, so the docs are stale/misleading (or the app is wired to the wrong
provider — worth confirming).

**Fix:** reconcile `docs/DATA_SOURCES.md` with `constants/config.ts` and the actual endpoint.

---

### 16. `getRevisionDates` compares floats with `!==`

```ts
// src/services/fuelApi.ts:27
if (history[i].price !== lastPrice) {
```

Prices are parsed from strings, so precision/formatting differences could split a flat period into
spurious revisions. Low probability, but normalising to a fixed precision before comparison is safer.

**Fix:** round prices to 2 decimals in `fetchHistory` before comparison.

---

### 17. History "RECORDS" count is the revision count

```tsx
// src/app/history.tsx:166
{APP_STRINGS.history.priceHistory} · {history.length} {APP_STRINGS.history.records}
```

`history` here is the output of `getRevisionDates`, so the count is revisions, not raw records.

**Fix:** show the raw record count, or relabel to "revisions".

---

### 18. `Intl`/`timeZone` support risk on Hermes

`dateUtils.ts` relies on `toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' })`. On Android Hermes
without full ICU, `Intl.DateTimeFormat` with a `timeZone` option may not be honoured (or may throw),
producing wrong or "Invalid Date" output.

**Fix:** verify on a physical Android device; if unreliable, format dates manually from the ISO parts.

---

## Informational

### 19. Dead/unused code and documented-but-missing UI

- Unused components: `MarketSummary`, `FuelCard`, `PriceCard`, `MiniPriceCard`.
- Unused helpers: `formatPriceCompact`, `formatChange`, `formatPercent`, `FUEL_SLUGS`.
- `ARCHITECTURE.md` says the Home screen should include a **Market Summary**, but it is not rendered.
- The unused cards carry their own inconsistencies (see #11), so they are a maintenance hazard if
  re-enabled.

**Fix:** remove dead code or wire it up; keep the docs in sync.

---

## Verification performed

Live requests against the provider (2026-10-19):

```bash
curl -s "https://api2.autoones.com/api/fuel-prices"
# {"prices":[{"fuel":"Petrol","slug":"petrol","price_pkr":386.3,"change_pkr":0,"effective_date":"2026-10-19",...},
#           {"fuel":"Diesel","slug":"diesel","price_pkr":396.96,"change_pkr":0,"effective_date":"2026-10-19",...}]}

curl -s "https://api2.autoones.com/api/fuel-prices/history?fuel=petrol&view=daily&limit=8"
# rows are newest-first; price_pkr is a string ("386.30"); change_pkr is day-over-day
```

- The history endpoint accepts `fuel=petrol` and returns descending rows (confirmed).
- `limit=60` returns 60 unique rows spanning 2026-08-08 → 2026-10-19, with gaps on weekends/holidays.
  This confirms that "daily" history is not calendar-dense, which is why the 30-day window in #1 can
  miss revisions.
- The latest endpoint's `change_pkr` is `0` for 2026-10-19, while the app displays `-7.56` (the change
  from the 2026-10-16 revision) — confirming #3.
