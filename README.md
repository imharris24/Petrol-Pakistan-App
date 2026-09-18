# FuelTrack Pakistan - Project Overview

## What This App Is

A production-quality **React Native Expo** mobile application for tracking Pakistan fuel prices. It displays current OGRA-notified fuel prices, price changes, historical data, and statistics.

**App Name:** FuelTrack Pakistan  
**Tagline:** Pakistan's Fuel Prices, Updated Daily.

## Core Purpose

Answer three questions immediately:
1. What is petrol today?
2. Did it go up or down?
3. What has happened to the price recently?

Everything else is secondary.

## Key Features (v1)

- Today's fuel prices (Petrol, Diesel, Kerosene, LPG)
- Price changes vs. previous notification
- Historical price charts with date filtering
- Price statistics (current, average, highest, lowest)
- Market summary / movement overview
- Banner advertising (AdMob)
- Offline caching with AsyncStorage
- Pull-to-refresh
- Responsive design for all phone sizes

## Explicitly NOT Building (v1)

No calculators, forecasts, fuel alerts, user accounts, authentication, maps, city comparison, social features, or other advanced features. Architecture should make them easy to add later.

## Tech Stack

- React Native + Expo
- TypeScript
- Expo Router (file-based navigation)
- Functional components + React hooks
- AsyncStorage (local caching)
- Modern chart library (compatible with Expo)
- @expo/vector-icons
- Google Mobile Ads / AdMob (banner ads)

## Data Source

**OilPrices.pk Pakistan Fuel Price API**

- Latest: `https://oilprices.pk/api/latest`
- History: `https://oilprices.pk/api/price-history?product=Petrol&year=2026&limit=100`
- No API key required
- CC BY 4.0 license (attribution required)
- Provides: Petrol, Diesel, Kerosene, LPG
- LPG priced per kg; others per litre

## Brand / Visual Direction

- Premium, modern, trustworthy
- Financial/utility oriented
- Clean, fast, information-first
- Pakistani without looking cliché

**Avoid:** excessive gradients, glassmorphism, cartoon illustrations, neon colors, excessive animations, fake 3D objects, giant hero images, visual clutter.

## Color Palette

| Role | Color | Hex |
|------|-------|-----|
| Primary | Deep Green | `#0B5D3B` |
| Secondary | Dark Green | `#083F2A` |
| Accent | Fuel Orange | `#F59E0B` |
| Background | Light Gray | `#F6F8F7` |
| Card | White | `#FFFFFF` |
| Primary Text | Near Black | `#111827` |
| Secondary Text | Gray | `#667085` |
| Positive/Decrease | Green | `#087F5B` |
| Negative/Increase | Red | `#D92D20` |
| Border | Light Gray | `#E5E7EB` |

## Typography

- Font: Inter or SF Pro style system font
- App title: 18-20px / semibold
- Section headings: 20-24px / bold
- Fuel name: 16-18px / semibold
- Main price: 32-40px / bold (should visually dominate each card)
- Currency: 14-16px
- Secondary info: 12-14px
- Stats: 22-28px / bold

## Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed folder structure and code organization.

## Screens

1. **Home** - Today's prices, market summary, ad banner
2. **History** - Price chart, date filters, history list
3. **Stats** - Calculated statistics for selected fuel
4. **More** - About, data source, attribution, version

Navigation: Bottom tabs (Home, History, Stats, More)

## Acceptance Criteria

- `npx expo start` works
- TypeScript has no errors
- Home screen loads real API data
- Prices dynamically populated
- Previous-price changes calculated correctly
- Percentages calculated correctly
- History loads from API
- Charts use real history
- Stats use real history
- Cached data works offline
- Pull-to-refresh works
- API failures handled gracefully
- Banner ads have reusable component
- Development uses test ads
- Production IDs configurable
- UI works across screen sizes
- No hard-coded prices
- No fake data
- No unnecessary features
- No UI overflow
- No content hidden under safe areas
