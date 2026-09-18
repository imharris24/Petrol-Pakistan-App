# UI Specifications & Screen Designs

## Navigation

**Bottom tabs:** Home | History | Stats | More

- Selected tab: green/orange accent
- Unselected tabs: muted gray
- Clean icons from @expo/vector-icons

## Screen: Home

### Layout Structure

```
Header (FuelTrack + settings icon)
  ↓
Today's Prices + date
  ↓
Petrol Hero Card (large, prominent)
  ↓
Diesel + Kerosene (side by side, smaller)
  ↓
LPG Card (smaller)
  ↓
Ad Banner
  ↓
Market Summary (price movements)
  ↓
Last Updated info
  ↓
Source attribution
```

### Header

Left:
```
FuelTrack
Pakistan Fuel Prices
```

Right: Small settings/info icon

No huge logo. Simple fuel-drop/flame icon if desired.

### Date Display

```
Today's Fuel Prices
18 September 2026
```

Date must be generated dynamically. Never hard-code.

### Petrol Hero Card

White card, subtle border, small green accent.

```
⛽ PETROL
Motor Spirit · 92 RON

Rs. 390.79
per litre

↓ Rs. 0.43    -0.11%

Previous
Rs. 391.22
```

- Current price is the largest element
- Change indicator visually obvious but not huge
- Simple fuel-pump icon (no giant photograph)

### Diesel / Kerosene / LPG Cards

Smaller cards than Petrol.

**Diesel:**
```
DIESEL

Rs. 424.92
per litre

↑ Rs. 3.47
+0.82%
```

**Kerosene:**
```
KEROSENE

Rs. 324.35
per litre
```

**LPG:**
```
LPG

Rs. 258.65
per kg        ← MUST say "per kg"
```

### Change Indicator Component

Reusable across all cards.

**Decrease (green):**
```
↓ Rs. 0.43
-0.11%
```

**Increase (red):**
```
↑ Rs. 3.47
+0.82%
```

**No change (gray):**
```
— No change
0.00%
```

Rules:
- Use icons AND text, not color alone
- Green for decrease (price went down = good for consumer)
- Red for increase
- Gray for no change

### Market Summary

```
TODAY'S MOVEMENT

Petrol       ↓ Rs. 0.43
Diesel       ↑ Rs. 3.47
Kerosene     —
LPG          ↑ Rs. 4.33
```

### Update Information

```
Updated
18 Sep 2026

Effective date
18 Sep 2026

Source: OilPrices.pk
```

Use wording: "Latest notified price" or "Latest available price". Never claim "live" unless actually live.

## Screen: History

### Layout Structure

```
Price History (header)
  ↓
Fuel selector (Petrol | Diesel | Kerosene | LPG)
  ↓
Date range selector (7D | 30D | 90D | 1Y | ALL)
  ↓
Price Chart
  ↓
Current / Average / Highest / Lowest stats
  ↓
Ad Banner
  ↓
History list (FlatList)
```

### Fuel Selector

Segmented control:
```
[ Petrol ▼ ] | Diesel | Kerosene | LPG
```

### Date Range Selector

```
[ 7D ] [ 30D ] [ 90D ] [ 1Y ] [ ALL ]
```

If available data doesn't support a range, constrain to available data and show:
```
Available history: 21 Jul 2026 – 18 Sep 2026
```

Do not fabricate historical records.

### Price Chart

Clean line chart:
- Minimal grid lines
- No unnecessary axis clutter
- Readable dates on x-axis
- Responsive width (use `useWindowDimensions()`)
- Smooth line
- Subtle area fill if appropriate
- Price tooltip on press: `18 Sep 2026 / Rs. 390.79`
- Accessible labels
- No fixed pixel widths

Example:
```
Petrol Price

400 ┤                         ●
    │                    ╭────
380 ┤               ╭────╯
    │          ╭────╯
360 ┤     ╭────╯
    └────────────────────────
      Aug      Sep
```

### History List

Below chart, show actual notification history using FlatList (NOT `.map()` in ScrollView).

```
PRICE HISTORY

18 Sep 2026              Rs. 390.79
↓ Rs. 0.43

17 Sep 2026              Rs. 391.22
↑ Rs. 6.88

16 Sep 2026              Rs. 384.34
↑ Rs. 4.10
```

## Screen: Stats

### Layout Structure

```
Statistics (header)
  ↓
Fuel selector
  ↓
Current / Average / Highest / Lowest cards
  ↓
Recorded revisions count
  ↓
Period date range
  ↓
First recorded / Latest recorded prices
  ↓
Total change / Percentage change
  ↓
Ad Banner
```

### Statistics Display

```
[ Petrol ▼ ]

CURRENT
Rs. 390.79

AVERAGE
Rs. 343.67

HIGHEST
Rs. 391.22

LOWEST
Rs. 315.80

Total recorded revisions: 41
Period: 21 Jul 2026 – 18 Sep 2026
```

All values calculated from actual records. Never hard-coded.

If user selects 30D, calculate stats for that range. If ALL, use all records.

## Screen: More

### Layout

```
About FuelTrack

Data Source
OilPrices.pk

Data Attribution
[fuel prices disclaimer text]

App Version

Privacy (maybe later)
Terms (maybe later)
```

Minimal. No meaningless menu items.

## Loading State

Never show blank screen. Use skeleton placeholders matching actual layout.

```
Today's Prices

████████████
████████████████

████████████
████████████████
```

Avoid giant spinner as entire loading experience.

## Error State

**API fails, no cache:**
```
Unable to update prices

We couldn't retrieve the latest fuel prices.

[ Try Again ]
```

**API fails, cache exists:**
```
Showing last available data
Updated 42 minutes ago

[ Try Again ]
```

## Empty Data State

**No history for product:**
```
History unavailable

There isn't enough historical data for this fuel yet.
```

**Single history point:**
```
Not enough data to calculate change.
```

Never show fake charts or manufacture data.

## Responsive Design Requirements

Support these widths approximately:
- 320px (small Android)
- 375px (standard)
- 390px (standard)
- 430px (large)
- 480px+ (extra large)

Requirements:
- Flexbox layouts
- Percentage/flexible widths
- `useWindowDimensions()` for screen size
- SafeAreaView / safe-area-context
- Responsive spacing
- Platform-aware typography where necessary

On larger phones:
- Increase horizontal content width slightly
- Keep readable line lengths
- Avoid enormous cards
- Maintain balanced whitespace

## Safe Areas

Properly support:
- iPhone notch
- Dynamic Island
- Android status bars
- Android navigation bars
- Gesture navigation

Never allow content to hide behind system UI.

## Animations

Use subtle animations only:
- Price number fade/slide when updated
- Skeleton shimmer
- Tab transitions
- Chart appearance

Avoid:
- Bouncing cards
- Excessive parallax
- Rotating fuel pumps
- Flashy gradients
- Animation everywhere

App should feel fast, not like a demo.

## Accessibility

- Readable contrast ratios
- Accessible touch targets (minimum ~44px)
- Accessibility labels on interactive elements
- Icons should not be the only way to communicate price movement
- Support larger text where practical
