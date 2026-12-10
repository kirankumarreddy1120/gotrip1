# GoTrip Deployment Guide

## Overview

This document covers deploying the GoTrip web application to Render:
- Frontend: Render Static Site
- Backend: Render Web Service
- Database: MongoDB Atlas

## 1. Prerequisites

- A Render account
- A MongoDB Atlas cluster and database user
- A Render-generated frontend URL or custom domain

## 2. Deploying with Render Blueprint

The root `render.yaml` defines both the API and frontend. In Render, choose **New > Blueprint**, connect this repository, and apply the Blueprint. Render will request the secret values marked `sync: false`.

Set `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET` to production values. Set `CORS_ORIGIN` to the exact public URL of the deployed frontend, with no trailing slash. The frontend API URL is linked to the backend service by the Blueprint.

Optional frontend build variables such as `VITE_IMAGE_URL`, `VITE_GOOGLE_MAPS_API_KEY`, and `VITE_RAZORPAY_KEY_ID` can be added to the `gotrip-frontend` service in Render. Changes to Vite variables require a new frontend deployment.

The frontend is configured for SPA routing so client-side routes resolve to `index.html`.

## 3. Backend environment variables

### Environment variables
Set these in the Render service environment section:
- NODE_ENV=production
- MONGODB_URI=your MongoDB Atlas connection string
- ACCESS_TOKEN_SECRET=a strong secret
- REFRESH_TOKEN_SECRET=a strong secret
- ACCESS_TOKEN_TTL=15m
- REFRESH_TOKEN_TTL=30d
- CORS_ORIGIN=https://your-frontend.onrender.com
- COOKIE_SECURE=true
- LOG_LEVEL=info

Render supplies the port automatically. The configured health check is `/api/health`.

## 4. Database setup (MongoDB Atlas)

1. Create a cluster in MongoDB Atlas.
2. Create a database user with read/write access.
3. Configure Atlas network access to permit connections from Render. For initial setup, Atlas commonly uses `0.0.0.0/0`; secure the database with a strong user password.
4. Copy the connection string into MONGO_URI.

## 5. Production checklist

- [ ] Frontend build succeeds with npm run build
- [ ] Backend tests pass with npm test
- [ ] MongoDB Atlas connection string is valid
- [ ] Frontend CORS origin matches the deployed Render frontend URL
- [ ] JWT secrets are strong and unique
- [ ] COOKIE_SECURE is enabled in production
- [ ] Render health endpoint returns 200
- [ ] API base URL in the frontend points to the deployed backend

## 6. Recommended deployment order

1. Deploy MongoDB Atlas and create the database user.
2. Deploy the backend to Render.
3. Verify /api/health returns a success response.
4. Deploy the frontend to Render.
5. Confirm the UI can authenticate and call API routes.

## 7. Mobile app

The Expo mobile app is distributed through Expo/EAS or app stores rather than hosted as a Render web service. Configure its API base URL to the deployed Render backend before creating a production build.
