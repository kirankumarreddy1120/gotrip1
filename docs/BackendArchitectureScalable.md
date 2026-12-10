# GoTrip India Scalable Backend Architecture

## 1. Overview

GoTrip India is a multi-role travel booking platform with four primary user types:

- Traveller
- Cab Driver
- Tour Guide
- Admin

The backend must support a premium booking experience from landing page to confirmation while remaining scalable for production growth, future integrations, and larger traffic volumes.

This architecture is designed for:

- Secure authentication and authorization
- Role-based booking and provider workflows
- Payment processing and verification
- Real-time notifications
- Admin operations and analytics
- Future expansion into mobile apps and third-party integrations

---

## 2. Architectural Goals

The backend should be:

- Modular and maintainable
- Secure by default
- Scalable horizontally
- Resilient to service failures
- Easy to evolve as the product grows

### Core design principles

- Separate concerns between controllers, services, and data access
- Centralize validation, error handling, and logging
- Use role-based access control everywhere
- Treat booking and payment as transactional business workflows
- Use event-driven patterns for notifications and downstream actions

---

## 3. Recommended Tech Stack

### Backend runtime and framework
- Node.js with TypeScript
- NestJS or Express + TypeScript
- MongoDB with Mongoose
- Redis for caching and queues
- JWT for authentication
- Razorpay for payments
- Google Maps APIs for location-related features
- Cloudinary or AWS S3 for image/media storage
- Logger: Winston or Pino
- Monitoring: Sentry, Datadog, or similar

### Why this stack
- TypeScript improves safety and maintainability
- NestJS provides strong modular structure and dependency injection
- MongoDB is a good fit for flexible booking and profile data
- Redis helps with caching, rate limiting, and async workflows

---

## 4. Folder Structure

```text
backend/
  src/
    app.module.ts
    main.ts
    config/
      env.config.ts
      database.config.ts
      jwt.config.ts
      payment.config.ts
      map.config.ts
      redis.config.ts
    common/
      constants/
      decorators/
      dto/
      enums/
      filters/
      guards/
      interceptors/
      pipes/
      utils/
      exceptions/
    modules/
      auth/
        auth.controller.ts
        auth.service.ts
        auth.module.ts
        dto/
        strategies/
        guards/
      users/
        users.controller.ts
        users.service.ts
        users.module.ts
        dto/
      profiles/
        traveller-profiles/
        driver-profiles/
        guide-profiles/
      destinations/
        destinations.controller.ts
        destinations.service.ts
        destinations.module.ts
        dto/
      bookings/
        bookings.controller.ts
        bookings.service.ts
        bookings.module.ts
        dto/
      ride-requests/
        ride-requests.controller.ts
        ride-requests.service.ts
        ride-requests.module.ts
      guide-requests/
        guide-requests.controller.ts
        guide-requests.service.ts
        guide-requests.module.ts
      payments/
        payments.controller.ts
        payments.service.ts
        payments.module.ts
      notifications/
        notifications.controller.ts
        notifications.service.ts
        notifications.module.ts
      admin/
        admin.controller.ts
        admin.service.ts
        admin.module.ts
      media/
        media.controller.ts
        media.service.ts
        media.module.ts
    shared/
      repositories/
      interfaces/
      types/
      validators/
      services/
    infrastructure/
      queue/
      email/
      websocket/
      logger/
  test/
  docs/
```

---

## 5. MVC-Like Architecture

The backend should follow a modular MVC-style architecture:

### Controllers
- Receive HTTP requests
- Validate request shape at the boundary
- Delegate business tasks to services
- Return consistent HTTP responses

### Services
- Contain business logic
- Enforce role and ownership rules
- Coordinate multiple domain actions
- Call repositories or external providers

### Models / Schemas
- Represent database documents
- Define validation, defaults, indexes, and relationships
- Encapsulate domain rules where appropriate

### Repositories / Data Access Layer
- Encapsulate database operations
- Keep persistence logic out of business services
- Make it easier to swap storage later if needed

### DTOs and Validation
- Define request and response contracts
- Validate payloads before reaching services
- Prevent invalid state transitions

### Shared infrastructure
- Auth guards and interceptors
- Exception filters
- Logging and metrics
- Queue and notification providers

---

## 6. Database Design

### Storage approach
MongoDB is appropriate because the application contains flexible documents such as user profiles, bookings, notifications, and itinerary metadata.

### Core collections

1. users
   - Shared account and authentication data
   - Fields: id, email, passwordHash, phone, role, status, isVerified, lastLoginAt, createdAt, updatedAt

2. travellerProfiles
   - Traveller-specific profile information
   - Fields: userId, fullName, avatarUrl, preferences, city, languagePreference, loyaltyPoints

3. driverProfiles
   - Driver-specific profile and availability
   - Fields: userId, licenceNumber, vehicleType, vehicleNumber, currentLocation, availabilityStatus, rating, experienceYears, vehicleImageUrl

4. guideProfiles
   - Guide-specific profile and expertise
   - Fields: userId, expertise, languages, bio, certifications, availabilityStatus, rating, location, hourlyRate

5. destinations
   - Travel destinations and regions
   - Fields: name, state, region, description, imageUrls, coordinates, category, popularityScore, tags, isFeatured, isActive

6. places
   - Attractions or itinerary stops within destinations
   - Fields: destinationId, name, description, imageUrls, coordinates, entryFee, durationEstimate, highlights

7. itineraries
   - Traveller-generated or system-generated trip plans
   - Fields: travellerId, destinationId, selectedPlaces, estimatedBudget, travelDays, notes, status

8. bookings
   - Primary booking entity
   - Fields: bookingId, travellerId, itineraryId, tripDate, tripDuration, cabRequired, guideRequired, status, estimatedAmount, finalAmount, notes, createdAt, updatedAt

9. rideRequests
   - Driver request workflow tied to a booking
   - Fields: bookingId, driverId, pickupLocation, dropLocation, status, requestedAt, respondedAt, reason

10. guideRequests
   - Guide request workflow tied to a booking
   - Fields: bookingId, guideId, serviceLocation, status, requestedAt, respondedAt, reason

11. payments
   - Payment records and lifecycle states
   - Fields: bookingId, amount, currency, provider, orderId, paymentId, signature, status, createdAt, updatedAt

12. notifications
   - User-facing alerts and system messages
   - Fields: recipientId, type, title, body, referenceType, referenceId, isRead, createdAt

13. auditLogs
   - Admin and system activity trail
   - Fields: actorId, actorRole, action, entityType, entityId, metadata, createdAt

14. reviews
   - Post-trip feedback and provider ratings
   - Fields: bookingId, reviewerId, targetUserId, rating, comment, createdAt

15. mediaUploads
   - Optional for handling profile images or destination media
   - Fields: ownerId, ownerType, url, mimeType, size, createdAt

---

## 7. Collection Relationships

### User-to-profile relationships
- One user has one role-based profile document depending on role
- Traveller, Driver, and Guide profiles are linked via userId

### Booking relationships
- One booking belongs to one traveller
- One booking may have one or more provider requests
- One booking may have one payment record
- One booking may generate multiple notifications

### Provider relationships
- A driver can receive many rideRequests over time
- A guide can receive many guideRequests over time
- Provider requests belong to a booking and a provider user

### Destination and itinerary relationships
- Places belong to destinations
- An itinerary references one or more places and one or more destinations
- Bookings reference an itinerary or a derived trip plan

### Admin relationships
- Admins do not own bookings directly but can manage all records across the system

---

## 8. REST API Design

The backend should expose versioned REST APIs with clear role-based access.

### Authentication APIs
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout
- GET /api/v1/auth/me

### User and profile APIs
- GET /api/v1/users/me
- PATCH /api/v1/users/me
- GET /api/v1/users/:id
- PATCH /api/v1/users/:id
- GET /api/v1/drivers/available
- GET /api/v1/guides/available

### Destination and place APIs
- GET /api/v1/destinations
- GET /api/v1/destinations/:id
- GET /api/v1/destinations/:id/places
- POST /api/v1/destinations
- PATCH /api/v1/destinations/:id
- DELETE /api/v1/destinations/:id

### Booking APIs
- POST /api/v1/bookings
- GET /api/v1/bookings/me
- GET /api/v1/bookings/:id
- PATCH /api/v1/bookings/:id
- PATCH /api/v1/bookings/:id/status
- DELETE /api/v1/bookings/:id

### Provider request APIs
- POST /api/v1/bookings/:id/ride-request
- GET /api/v1/ride-requests/me
- PATCH /api/v1/ride-requests/:id/accept
- PATCH /api/v1/ride-requests/:id/reject
- POST /api/v1/bookings/:id/guide-request
- GET /api/v1/guide-requests/me
- PATCH /api/v1/guide-requests/:id/accept
- PATCH /api/v1/guide-requests/:id/reject

### Payment APIs
- POST /api/v1/payments/create-order
- POST /api/v1/payments/verify
- GET /api/v1/payments/me
- GET /api/v1/payments/:id

### Notification APIs
- GET /api/v1/notifications
- PATCH /api/v1/notifications/:id/read
- DELETE /api/v1/notifications/:id

### Admin APIs
- GET /api/v1/admin/dashboard/summary
- GET /api/v1/admin/users
- GET /api/v1/admin/bookings
- GET /api/v1/admin/payments
- GET /api/v1/admin/destinations
- PATCH /api/v1/admin/users/:id/status
- PATCH /api/v1/admin/bookings/:id/status

---

## 9. Authentication Flow

### Registration flow
1. User registers with name, email, phone, password, and role
2. Server creates a user record
3. Server creates a profile document for the corresponding role
4. The user account is activated or marked pending based on business rules
5. JWT access and refresh tokens are issued

### Login flow
1. User submits email and password
2. Server validates credentials
3. Server verifies account status and role
4. Server issues access and refresh tokens
5. Refresh token is stored securely and rotated on use

### Token strategy
- Access token: short-lived, used for API calls
- Refresh token: longer-lived, rotated on every use
- Logout invalidates refresh token and clears server-side session state

### Recommended auth model
- Password hashing with a strong one-way algorithm
- Multi-factor authentication can be added later for admin or provider accounts
- Token blacklisting or revocation should be supported for security operations

---

## 10. Authorization Flow

Authorization should be enforced at both route and service layers.

### Roles and permissions

#### Traveller
- Create and manage their own bookings
- View personal payments and notifications
- Access trip-planning and booking flow

#### Driver
- View ride requests assigned to them
- Accept or reject ride requests
- Update availability and vehicle profile

#### Guide
- View guide requests assigned to them
- Accept or reject requests
- Update guide availability and profile information

#### Admin
- Manage all users, bookings, providers, destinations, payment records, and notifications
- Access platform analytics and audit logs

### Access control strategy
- Use role guards for broad access checks
- Use ownership checks for resource-specific access
- Deny by default

---

## 11. Booking Workflow

The booking workflow should reflect the frontend flow and support future scaling.

### Booking states
- draft
- pending_provider_assignment
- driver_requested
- driver_accepted
- driver_rejected
- guide_requested
- guide_accepted
- guide_rejected
- pending_payment
- paid
- confirmed
- cancelled
- completed

### End-to-end flow
1. Traveller creates a booking draft from the trip planner
2. System stores selected destinations, places, and trip preferences
3. Booking is created with status pending_provider_assignment
4. If cab is required, a rideRequest is created and sent to available drivers
5. If guide is required, a guideRequest is created and sent to available guides
6. Providers either accept or reject the request
7. Once providers are confirmed, booking moves to pending_payment
8. Payment is created and verified
9. Booking moves to confirmed after successful payment
10. Booking is completed after service delivery or marked cancelled if interrupted

### Business rules
- A booking can require one or both providers
- Provider requests should be cancellable before acceptance
- Rejected or expired requests should trigger fallback logic or another provider search
- Booking updates should be logged in auditLogs

---

## 12. Payment Workflow

Payments should be handled as a dedicated domain with idempotency and auditability.

### Payment lifecycle
- initiated
- pending
- succeeded
- failed
- refunded
- cancelled

### Flow
1. Traveller initiates payment for a finalized booking
2. Backend creates a payment order with Razorpay
3. Payment gateway returns an order payload
4. Frontend completes the payment flow
5. Backend verifies the signature and final payment state
6. Booking is updated to confirmed on success
7. Notifications are sent to the traveller, providers, and admin

### Payment design requirements
- Idempotent order creation and verification
- Secure server-side signature validation
- Webhook support for payment callbacks
- Explicit failure handling for incomplete or rejected payments

---

## 13. Notification Workflow

Notifications should be central, persistent, and event-driven.

### Trigger events
- Booking created
- Driver request sent
- Driver accepted or rejected
- Guide request sent
- Guide accepted or rejected
- Payment initiated
- Payment succeeded
- Payment failed
- Booking confirmed
- Booking cancelled

### Delivery approach
- Store notifications in MongoDB
- Push real-time updates via WebSocket or Server-Sent Events
- Provide polling fallback if needed
- Keep notifications unread/read state for user experience

### Notification types
- booking
- payment
- provider_request
- system
- admin_alert

---

## 14. Error Handling Strategy

A robust backend must handle failures consistently and predictably.

### Error handling principles
- Centralize error responses
- Avoid leaking internal stack traces to clients
- Standardize error codes and messages
- Log failures with correlation IDs
- Preserve audit trail for important domain failures

### Recommended approach
- Use custom exception classes for validation, auth, authorization, payments, and not-found cases
- Use middleware or filters to transform exceptions into structured responses
- Validate request payloads early using DTOs and validation pipes
- Retry transient external-service failures where appropriate
- Separate user-facing errors from internal operational errors

### Example response format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Please provide a valid email address",
    "details": []
  }
}
```

---

## 15. Environment Configuration

Environment variables should be managed centrally and never hardcoded into source files.

### Required environment variables
- PORT
- NODE_ENV
- MONGO_URI
- REDIS_URL
- JWT_ACCESS_SECRET
- JWT_REFRESH_SECRET
- JWT_ACCESS_TTL
- JWT_REFRESH_TTL
- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- GOOGLE_MAPS_API_KEY
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

### Configuration strategy
- Keep a .env file for local development
- Use .env.example as a safe template
- Load configuration through a dedicated config module
- Avoid printing secrets in logs
- Use separate environment files for development, staging, and production

---

## 16. Security Best Practices

### Authentication and authorization
- Use JWT with refresh-token rotation
- Securely hash passwords
- Enforce role-based access control on every protected endpoint
- Require ownership checks for user-specific resources

### Input and transport security
- Validate all request bodies and query parameters
- Use HTTPS in production
- Apply rate limiting for auth and payment APIs
- Restrict CORS to trusted origins

### Data security
- Never store plain-text secrets or passwords
- Limit database access to least privilege
- Encrypt sensitive data where appropriate
- Store file uploads in dedicated media storage with signed access

### Operational security
- Use centralized logging and monitoring
- Alert on unusual auth, payment, or booking activity
- Maintain audit logs for critical actions
- Keep dependencies updated and monitor vulnerabilities

---

## 17. Scalability Strategy

To support future growth, the backend must be ready for scale.

### Horizontal scaling
- Deploy multiple stateless API instances behind a load balancer
- Keep session state externalized via JWT and Redis

### Performance optimization
- Add indexes on frequently queried fields such as email, role, status, bookingId, providerId, and timestamps
- Cache static content and frequently accessed destinations
- Use pagination for large list endpoints

### Asynchronous processing
- Use queues for notifications, payment callbacks, and background processing
- Decouple provider notifications from primary request handling

### Observability
- Structured logs with request IDs
- Metrics for API latency, failure rate, payment success, and booking throughput
- Alerting for large drops in service quality

---

## 18. Recommended Implementation Phases

### Phase 1
- Authentication and user profiles
- Basic destination and place management
- Booking creation and retrieval

### Phase 2
- Driver and guide request workflows
- Notifications and real-time updates
- Booking status lifecycle

### Phase 3
- Payment integration and verification
- Admin management APIs
- Audit logs, reviews, and analytics

### Phase 4
- Scale readiness
- Microservices or service decomposition if product usage grows significantly
- Advanced monitoring, caching, and queue-based processing

---

## 19. Final Recommendation

The most scalable and maintainable architecture for GoTrip India is a modular, role-aware backend built around:

- Node.js + TypeScript
- NestJS or Express-based modular services
- MongoDB for flexible domain data
- Redis for caching/queues
- JWT-based auth with role guards
- Event-driven notifications and payment workflows

This design aligns well with the current React frontend flow while leaving room for growth into a production-grade travel platform.
