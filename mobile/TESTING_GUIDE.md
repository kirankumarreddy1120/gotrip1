# GoTrip Mobile Testing Guide

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Ensure `.env` is set for the target environment.

## Static Checks

- TypeScript type check:
  ```bash
  npm run type-check
  ```

- Expo doctor:
  ```bash
  npm run doctor
  ```

## Unit and Component Tests

The project uses Jest and `jest-expo`.

- Run tests:
  ```bash
  npm test
  ```

## Manual Verification

- Launch the app with `npm start`.
- Test authentication flow.
- Test booking and trip planner screens.
- Test push notification opt-in and backend token registration.
- Test maps and location permission prompts.

## Backend API Health

Use the backend health endpoint to verify the API:

```bash
curl http://localhost:5000/api/health
```

## Recommended CI Steps

1. Install dependencies
2. Run type check
3. Run unit tests
4. Run `npm run config:android`
5. Build a release bundle with `npm run build:android:aab`
