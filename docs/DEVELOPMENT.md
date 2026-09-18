# Development Guide

## Prerequisites

- Node.js (LTS version recommended)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on physical device or Android Studio/Xcode for emulators

## Setup

```bash
# Clone the repository
git clone <repository-url>
cd Petrol-Pakistan-App

# Install dependencies
npm install

# Start development server
npx expo start
```

## Required Packages

Core:
- `expo` - Expo framework
- `expo-router` - File-based routing
- `react-native` - React Native
- `react` - React
- `typescript` - TypeScript support
- `@types/react` - React type definitions

Data & Storage:
- `@react-native-async-storage/async-storage` - Local caching

UI:
- `@expo/vector-icons` - Icon library
- `react-native-safe-area-context` - Safe area handling
- `expo-status-bar` - Status bar control

Charts:
- `react-native-gifted-charts` or `victory-native` or `react-native-chart-kit` - Chart library (choose one compatible with Expo)

Ads:
- `react-native-google-mobile-ads` - AdMob integration

Utilities:
- `date-fns` or `dayjs` - Date handling (lightweight)

## TypeScript Configuration

Strict mode enabled. No `any` types unless absolutely unavoidable at API boundary.

## Expo Configuration

### app.json / app.config.ts

Key settings:
- `name`: "FuelTrack Pakistan"
- `slug`: "fueltrack-pakistan"
- `version`: "1.0.0"
- `orientation`: "portrait"
- `icon`: App icon
- `splash`: Splash screen with brand colors
- `ios`: Bundle identifier, supports tablet
- `android`: Package name, adaptive icon
- `plugins`: AdMob plugin if required

### Environment Variables

Create `.env` file (not committed to git):

```
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-3940256099942544/6300978111  # Test ID
```

Production:
```
EXPO_PUBLIC_ADMOB_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY  # Real ID
```

Use `__DEV__` flag to switch between test and production ad IDs.

## AdMob Setup

### Development

Use Google's official test banner ad unit:
```
ca-app-pub-3940256099942544/6300978111
```

### Production

1. Create AdMob account at https://admob.google.com
2. Register app
3. Create banner ad unit
4. Get production ad unit ID
5. Add to `.env` as `EXPO_PUBLIC_ADMOB_BANNER_ID`
6. Never commit production IDs to git

### Implementation

```typescript
// services/ads.ts or components/AdBanner.tsx
const isDevelopment = __DEV__;
const adUnitId = isDevelopment 
  ? 'ca-app-pub-3940256099942544/6300978111'  // Test ID
  : process.env.EXPO_PUBLIC_ADMOB_BANNER_ID;
```

Reserve proper banner height so UI doesn't jump when ad loads. Handle ad failure/loading/unavailable states gracefully.

## Running the App

### Android

```bash
# Using Expo Go (easiest)
npx expo start
# Scan QR code with Expo Go app

# Using Android Emulator
npx expo start --android

# Using EAS Build
eas build --platform android --profile development
```

### iOS

```bash
# Using Expo Go (easiest)
npx expo start
# Scan QR code with Expo Go app

# Using iOS Simulator
npx expo start --ios

# Using EAS Build
eas build --platform ios --profile development
```

### Production Build (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure

# Build for Android
eas build --platform android --profile production

# Build for iOS
eas build --platform ios --profile production

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

## Code Quality

### Linting

```bash
npm run lint
```

### Type Checking

```bash
npx tsc --noEmit
```

Run both before committing changes.

## Testing Checklist

### Devices
- Small Android phone (320px width)
- Normal Android phone (375-390px)
- Large Android phone (430px+)
- Small iPhone
- Modern iPhone with Dynamic Island

### Network Conditions
- Fast WiFi
- Slow network
- No network (airplane mode)
- API unavailable

### Data Scenarios
- Price increase
- Price decrease
- Unchanged price
- Missing previous record
- Missing product in API response
- Empty history
- Single history record
- Malformed API response

### UI States
- Long numbers
- Long dates
- Large accessibility text
- Ad loaded successfully
- Ad failed to load
- Cached data displayed
- Fresh data loaded

### Navigation
- Home → History
- History → Stats
- Stats → More
- Back navigation
- App restart (state persistence)

## Performance Considerations

- Use FlatList for history lists (not `.map()` in ScrollView)
- Memoize expensive calculations
- Avoid unnecessary re-renders
- Don't fetch same history repeatedly
- Cache API data in AsyncStorage
- Don't load huge datasets when unnecessary
- Use image assets sparingly
- Avoid heavy animation libraries

Main screen should render quickly from cache.

## Error Handling Rules

- Never let API errors crash the app
- Wrap API operations in try/catch
- Show user-friendly error messages
- Log development information (console.log, not exposed to users)
- Never expose raw API errors to users

**Bad:** `TypeError: Cannot read properties of undefined`  
**Good:** `We couldn't update fuel prices. Please try again.`

## Git Conventions

- Commit meaningful messages
- Don't commit secrets or API keys
- Don't commit `.env` file
- Stage only intended files
