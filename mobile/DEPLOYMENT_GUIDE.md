# GoTrip Mobile Deployment Guide

## Release Build Preparation

1. Ensure `.env` is configured for production.
2. Confirm `EXPO_PUBLIC_ENV=production` and `EXPO_PUBLIC_ENABLE_LOGS=false`.
3. Set `ANDROID_VERSION_CODE` to a new integer for each Android release.
4. Confirm `APP_NAME`, `EXPO_SLUG`, `ANDROID_PACKAGE`, and `IOS_BUNDLE_IDENTIFIER`.

## Android Release Builds

- Build APK for internal distribution:
  ```bash
  npm run build:android:apk
  ```

- Build AAB for Play Store submission:
  ```bash
  npm run build:android:aab
  ```

## iOS Release Builds

- Build an iOS release with EAS:
  ```bash
  npm run build:ios
  ```

## Publishing

- Android: use the generated AAB in Google Play Console.
- iOS: submit the generated archive through App Store Connect.

## Backend Requirements

The mobile release expects the backend to be available at the URL configured in `EXPO_PUBLIC_API_URL`. The backend must support secure cookies and JWT auth, plus the following endpoints:

- `/api/auth`
- `/api/traveller/*`
- `/api/driver/*`
- `/api/guide/*`
- `/api/bookings/*`
- `/api/payments/*`
- `/api/trip-planner`
- `/api/traveller/notifications`
- `/api/push-tokens`
- `/api/advanced-features`
- `/api/logs`

## Crash Reporting

- The app posts crash logs to `/api/logs` using `errorLogger.ts`.
- The backend stores logs in `backend/logs/error.log`.

## Optimization

- Assets are bundled with Expo via `assetBundlePatterns: ['**/*']`.
- `expo-updates` is configured to use SDK runtime version.
- TypeScript type checking is enforced with `npm run type-check`.
