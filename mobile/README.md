# GoTrip Mobile

## Trip Planner module

The mobile trip planner mirrors the traveller web experience while reusing the existing backend API and MongoDB-backed data model.

### Included features
- destination search and attraction cards
- budget and timeline summaries
- interactive map with current location
- route drawing and saved-trip cache
- backend-driven trip creation through the existing trip planner API

## Booking System

The mobile app now includes a booking experience that mirrors the web booking flow and reuses the existing backend booking, payment, and notification APIs.

### Included screens
- Booking history and status overview
- Booking creation and confirmation flow
- Payment confirmation and invoice-ready flow
- Realtime-ready booking updates through Socket.IO

### Notes
- The planner uses the existing traveller destination and tourist-place APIs.
- The booking screens call the existing backend routes under /api/bookings and /api/payments.
- Empty-state screens appear when the backend has no booking records yet.
- The module compiles cleanly with TypeScript and is ready to run on Android via Expo.

## Production Build Configuration

The app is configured for production Android builds with Expo and EAS.

- App icon: `assets/icon.png`
- Splash screen: `assets/splash-icon.png`
- Adaptive Android icon: `assets/android-icon-foreground.png` and `assets/android-icon-background.png`
- Environment config: `.env` and `app.config.js`
- Android release build scripts: `npm run build:android:apk` and `npm run build:android:aab`
- Google Maps config: `GOOGLE_MAPS_API_KEY`
- Notification registration: backed by `/api/push-tokens`
- Crash logging: global error boundary with logs posted to `/api/logs`
- Offline caching: Expo asset bundling plus AsyncStorage trip data storage

## Suggested Build Flow

1. Copy `.env.example` to `.env`
2. Set production values in `.env`
3. Run `npm install`
4. Run `npm run type-check`
5. Run `npm run config:android` to verify Android config
6. Run `npm run build:android:aab` for a release bundle

## Recommended Environment Variables

```text
EXPO_PUBLIC_API_URL=https://api.gotrip.example.com/api
EXPO_PUBLIC_ENV=production
EXPO_PUBLIC_ENABLE_LOGS=false
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
APP_NAME=GoTrip
EXPO_SLUG=gotrip-mobile
EXPO_APP_VERSION=1.0.0
ANDROID_PACKAGE=com.gotrip.mobile
IOS_BUNDLE_IDENTIFIER=com.gotrip.mobile
ANDROID_VERSION_CODE=2
```
