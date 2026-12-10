# GoTrip Mobile Installation Guide

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Expo CLI installed globally: `npm install -g expo-cli`
- EAS CLI installed globally: `npm install -g eas-cli`
- Android SDK for native builds or Expo Go for local testing

## Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd GOTRIP/mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` values for your deployment:
   - `EXPO_PUBLIC_API_URL`
   - `EXPO_PUBLIC_ENV`
   - `EXPO_PUBLIC_ENABLE_LOGS`
   - `GOOGLE_MAPS_API_KEY`
   - package identifiers and version code

5. Verify the configuration:
   ```bash
   npm run config:android
   ```

## Run Locally

- Start Expo Metro bundler:
  ```bash
  npm start
  ```

- Open in Android emulator or device:
  ```bash
  npm run android
  ```

- Open in iOS simulator (macOS only):
  ```bash
  npm run ios
  ```

## Notes

- The app uses `expo-notifications`, `react-native-maps`, and `expo-splash-screen`.
- Production build configuration is managed through `app.config.js`.
- App state and cached trip data are stored in AsyncStorage.
