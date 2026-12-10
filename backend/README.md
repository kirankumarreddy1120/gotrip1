# GoTrip India Backend Structure

This folder contains the initial backend scaffold for the GoTrip India application using Node.js, Express, and MongoDB.

## Purpose of each top-level folder

- config/: environment and database configuration files
- controllers/: request handlers for each route group
- middlewares/: reusable request/response processing logic
- models/: Mongoose schemas and data models
- routes/: API route registration and endpoint grouping
- services/: business logic layer that sits between controllers and models
- utils/: shared helper utilities and common functions
- validators/: request validation schemas and rules
- uploads/: file upload destination for images and documents
- logs/: runtime and error log storage
- constants/: shared enums, roles, statuses, and error code definitions
- helpers/: small support utilities for repetitive tasks

## Current scaffold status

The structure is intentionally scaffold-only. No business logic has been implemented yet.
