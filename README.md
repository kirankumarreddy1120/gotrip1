# GoTrip

GoTrip is a full-stack travel booking platform for travellers, drivers, guides, and administrators. The repository is organized as a monorepo with a React + TypeScript frontend, a React Native + Expo mobile app, and an Express + MongoDB backend.

## 1. Project Summary

GoTrip supports:
- traveller discovery, planning, booking, payment, and trip coordination
- role-aware dashboards for drivers, guides, and administration
- secure JWT authentication and protected route access
- modular support for realtime travel and route workflow features
- a React Native trip planner module with destination search, route visualization, saved trips, and offline caching support

## 2. Tech Stack

Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Framer Motion

Mobile
- React Native
- Expo
- Expo Location
- React Native Maps
- React Native Paper
- Async Storage + Secure Store

Backend
- Node.js
- Express
- MongoDB via Mongoose
- JWT auth
- Helmet, CORS, rate limiting, and sanitization middleware
- Socket.IO
- Cloudinary-ready upload abstraction

## 3. Repository Structure

- backend/: Express API, services, controllers, middleware, tests, and runtime configs
- frontend/: React client, pages, hooks, services, and route config
- mobile/: React Native + Expo traveller experience, including auth, dashboard, and trip planner
- docs/: deployment, API, requirements, and architecture documentation

## 4. Production Readiness Status

Status: Packaging-ready for deployment, with environment-specific secrets and external service credentials still required.

Verified evidence:
- Backend test verification: npm test completed with 70 passing tests and 0 failures.
- Frontend build verification: npm run build completed successfully with a production Vite build.
- Mobile build verification: npx tsc --noEmit completed successfully for the new trip planner module.

## 5. Quick Start

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Mobile

```bash
cd mobile
npm install
npx expo start --android
```

## 6. Environment Notes

Use the examples in:
- backend/.env.example
- frontend/.env.example

The deployment guide in docs/deployment.md should be used for production values.

## 7. Documentation Index

- docs/API.md — REST API reference
- docs/ProjectDocumentation.md — architecture, review, and readiness summary
- docs/InstallationGuide.md — setup and installation guide
- docs/UserManual.md — user-facing guide
- docs/DeveloperGuide.md — contributor guidance
- docs/FutureEnhancements.md — phased roadmap
- docs/deployment.md — deployment configuration guide

## 8. Recommended Production Deployment

- Frontend: Render Static Site
- Backend: Render Web Service
- Database: MongoDB Atlas

## 9. Final Production Assessment

The codebase is structurally mature and validated with passing tests and a clean frontend build. Final production cutover depends on configuring real deployment secrets, managed storage, and environment-specific provider keys.
