# GoTrip Installation Guide

## 1. Prerequisites

- Node.js 18+ recommended
- npm
- MongoDB Atlas or a local MongoDB instance
- Git
- optional: Vercel account, Render account, Cloudinary account

## 2. Clone the Repository

```bash
git clone <repo-url>
cd GOTRIP
```

## 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

## 4. Install Backend Dependencies

```bash
cd ../backend
npm install
```

## 5. Environment Setup

Copy and complete the environment files:

Backend:
- backend/.env.example -> backend/.env

Frontend:
- frontend/.env.example -> frontend/.env

Minimum backend variables:
- NODE_ENV
- PORT
- MONGO_URI
- ACCESS_TOKEN_SECRET
- REFRESH_TOKEN_SECRET
- ACCESS_TOKEN_TTL
- REFRESH_TOKEN_TTL
- CORS_ORIGIN

## 6. Run the App Locally

Backend:

```bash
cd backend
npm start
```

Frontend:

```bash
cd frontend
npm run dev
```

## 7. Verify Installation

Check:
- backend health endpoint: http://localhost:5000/api/health
- frontend app: http://localhost:5173

## 8. Production Setup Notes

Use the values described in docs/deployment.md.

## 9. Troubleshooting

If the backend port is blocked:
- stop the old process holding port 5000
- restart the backend service

If MongoDB is unavailable:
- confirm the connection string in MONGO_URI
- confirm Atlas network access and database user permissions
