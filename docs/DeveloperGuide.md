# GoTrip Developer Guide

## 1. Contributor Overview

This guide is for developers extending the GoTrip platform.

## 2. Backend Development Pattern

The backend is organized as:
- routes
- controllers
- services
- models
- validators
- middleware

When adding new features:
1. add or update route definitions
2. create the controller handler
3. implement service logic
4. validate payloads with the validator layer
5. verify with tests and secure middleware behavior

## 3. Frontend Development Pattern

The frontend is organized around:
- pages
- components
- hooks
- services
- context
- router

Use the centralized request logic in the shared API service layer and keep role-gated screens behind the access wrappers.

## 4. Testing Strategy

Backend tests are run using Node's test runner:

```bash
cd backend
npm test
```

Frontend build verification:

```bash
cd frontend
npm run build
```

## 5. Production Hardening Checklist

- bind secrets from environment files or deployment secret managers
- verify MongoDB connectivity for all runtime services
- validate CORS origins for all deployed environments
- verify provider keys for maps, cloud storage, and payment channels
- review logs and access trails for privileged admin actions

## 6. Recommended Next Steps

- complete the production Cloudinary storage flow
- connect a real map provider to the trip route visualization layer
- complete Socket.IO realtime UX on the client side
- add end-to-end automation for auth, booking, and payment flows
