# GoTrip India Backend Architecture

## 1. Product Vision

GoTrip India is a multi-role travel booking platform where a traveller can plan a trip, select destinations, request transport and tour services, complete payment, and receive booking confirmation. The backend must support four roles:

- Traveller
- Cab Driver
- Tour Guide
- Admin

The system must be secure, role-aware, extensible, and ready for future API integration with real payment and mapping services.

---

## 2. Recommended Tech Stack

### Core stack
- Runtime: Node.js with TypeScript
- Framework: NestJS for structured modular backend development
- Database: MongoDB with Mongoose
- Cache / queue: Redis
- Authentication: JWT with refresh-token rotation
- File storage: Cloudinary or AWS S3 for images and media
- Payments: Razorpay
- Maps: Google Maps APIs
- Logging / monitoring: Winston or Pino, plus Sentry / application monitoring

### Why this stack
- TypeScript improves safety for a growing product
- NestJS provides modular architecture and clear separation of concerns
- MongoDB fits the flexible document model for users, profiles, bookings, and notifications
- Redis supports fast caching and async notification handling

---

## 3. High-Level Architecture

The backend should be split into domain modules with clear ownership:

- Auth module
- User and profile management
- Destination and place management
- Booking lifecycle management
- Driver request management
- Guide request management
- Payment management
- Notification management
- Admin operations and reporting

### Proposed server topology
- API Gateway / entry layer
- Auth middleware and role guards
- Business modules
- Repository layer
- External services integration layer
- Event / notification layer

### Architectural principles
- Role-based access control at both route and service layers
- Domain-driven module boundaries
- Event-driven notifications for booking and payment updates
- Immutable audit trail for booking and payment changes
- Clear separation between command and query concerns

---

## 4. Folder Structure

```text
backend/
  src/
    app.module.ts
    main.ts
    config/
      env.config.ts
      db.config.ts
      jwt.config.ts
      payment.config.ts
      map.config.ts
    common/
      constants/
      decorators/
      filters/
      guards/
      interceptors/
      pipes/
      utils/
    modules/
      auth/
        auth.controller.ts
        auth.service.ts
        dto/
        strategies/
        guards/
      users/
        users.controller.ts
        users.service.ts
        dto/
      profiles/
        traveller-profiles/
        driver-profiles/
        guide-profiles/
      destinations/
        destinations.controller.ts
        destinations.service.ts
        dto/
      bookings/
        bookings.controller.ts
        bookings.service.ts
        dto/
      ride-requests/
        ride-requests.controller.ts
        ride-requests.service.ts
      guide-requests/
        guide-requests.controller.ts
        guide-requests.service.ts
      payments/
        payments.controller.ts
        payments.service.ts
      notifications/
        notifications.controller.ts
        notifications.service.ts
      admin/
        admin.controller.ts
        admin.service.ts
      media/
        media.controller.ts
        media.service.ts
    shared/
      repositories/
      interfaces/
      types/
      validators/
  test/
  docs/
```

---

## 5. MongoDB Collections

The data model should be document-oriented and optimized for rapid booking operations.

### Core collections

1. users
   - Stores shared identity and authentication data
   - Fields: id, email, passwordHash, phone, role, status, createdAt, updatedAt
   - Relationships: one user can own one traveller profile, one driver profile, or one guide profile

2. travellerProfiles
   - Stores traveller-specific information
   - Fields: userId, fullName, avatarUrl, preferences, favouriteDestinations, travelHistory

3. driverProfiles
   - Stores vehicle and driver availability information
   - Fields: userId, licenceNumber, vehicleType, vehicleNumber, vehicleImageUrl, currentLocation, availabilityStatus, rating, experienceYears

4. guideProfiles
   - Stores guide qualification and service information
   - Fields: userId, expertise, languages, bio, certifications, availabilityStatus, rating, location

5. destinations
   - Stores travel locations and place metadata
   - Fields: name, state, region, description, imageUrls, coordinates, category, popularityScore, tags, isActive

6. places
   - Stores itinerary-level sightseeing destinations or attraction nodes
   - Fields: destinationId, name, description, imageUrls, coordinates, entryFee, durationEstimate, highlights

7. bookings
   - Main booking record for a traveller’s trip request
   - Fields: bookingId, travellerId, destinationId, itinerary, selectedPlaces, cabRequired, guideRequired, tripDate, tripDuration, status, notes, createdAt, updatedAt

8. rideRequests
   - Tracks driver assignment and decision lifecycle for a booking
   - Fields: bookingId, driverId, requestedAt, status, responseAt, reason, pickupLocation, dropLocation

9. guideRequests
   - Tracks guide assignment and decision lifecycle for a booking
   - Fields: bookingId, guideId, requestedAt, status, responseAt, reason, serviceLocation

10. payments
   - Stores payment attempts and statuses
   - Fields: bookingId, amount, currency, provider, orderId, paymentId, signature, status, createdAt, updatedAt

11. notifications
   - Stores system-generated alerts for users
   - Fields: recipientId, type, title, body, referenceType, referenceId, isRead, createdAt

12. auditLogs
   - Stores important lifecycle and admin actions
   - Fields: actorId, actorRole, action, entityType, entityId, metadata, createdAt

13. reviews
   - Optional but useful for post-trip feedback
   - Fields: bookingId, reviewerId, targetUserId, rating, comment, createdAt

---

## 6. Relationships Between Collections

### User and profile relationships
- One user has one role-based profile document depending on role
- Traveller, Driver, and Guide profiles are linked to the same users collection through userId

### Booking relationships
- One booking belongs to one traveller
- A booking can optionally reference one rideRequest and one guideRequest
- A booking can have one payment record
- A booking can generate multiple notifications

### Provider relationship
- Ride requests and guide requests are independent workflow documents linked to bookings and provider users
- A driver or guide can have many requests over time

### Destination relationship
- Places belong to a destination
- Bookings may include many places and one or more destinations

### Admin relationship
- Admins do not own bookings themselves, but can view and manage all records

---

## 7. API Design Structure

The backend should expose a RESTful API with role-aware routes.

### Authentication APIs
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout
- GET /auth/me

### User and profile APIs
- GET /users/me
- PATCH /users/me
- GET /users/:id
- PATCH /users/:id
- GET /drivers/available
- GET /guides/available

### Destination APIs
- GET /destinations
- GET /destinations/:id
- POST /destinations
- PATCH /destinations/:id
- DELETE /destinations/:id
- GET /destinations/:id/places

### Booking APIs
- POST /bookings
- GET /bookings/me
- GET /bookings/:id
- PATCH /bookings/:id
- PATCH /bookings/:id/status
- POST /bookings/:id/ride-request
- POST /bookings/:id/guide-request
- DELETE /bookings/:id

### Provider workflow APIs
- GET /ride-requests/me
- PATCH /ride-requests/:id/accept
- PATCH /ride-requests/:id/reject
- GET /guide-requests/me
- PATCH /guide-requests/:id/accept
- PATCH /guide-requests/:id/reject

### Payment APIs
- POST /payments/create-order
- POST /payments/verify
- GET /payments/:id
- GET /payments/me

### Notification APIs
- GET /notifications
- PATCH /notifications/:id/read
- DELETE /notifications/:id

### Admin APIs
- GET /admin/dashboard/summary
- GET /admin/users
- GET /admin/bookings
- GET /admin/payments
- GET /admin/destinations
- PATCH /admin/users/:id/status
- PATCH /admin/bookings/:id/status

---

## 8. Authentication Flow

### Registration flow
1. User registers with email, phone, password, and selected role
2. System creates a user record and the corresponding role-based profile
3. Account is marked pending until profile verification is completed if required
4. JWT tokens are issued after successful activation

### Login flow
1. User submits email and password
2. System validates credentials and checks account status
3. Server issues access token and refresh token
4. Refresh token is stored securely and rotated on use

### Session handling
- Access token: short-lived, used for API access
- Refresh token: long-lived, rotated, revoked on logout or suspicious activity
- Logout should invalidate the refresh token and clear the session state

### Security recommendations
- Passwords must be hashed using strong one-way hashing
- All sensitive endpoints must require JWT authentication
- Role and ownership checks must happen in the service layer even if route guards are present

---

## 9. Authorization Flow

Authorization should be based on role and resource ownership.

### Role definitions
- Traveller
  - Can create and manage their own bookings
  - Can view personal payments and notifications
  - Cannot access admin or provider management APIs

- Driver
  - Can view ride requests assigned to them
  - Can accept or reject ride requests
  - Can update their availability profile
  - Cannot manage admin resources

- Guide
  - Can view guide requests assigned to them
  - Can accept or reject requests
  - Can update guide availability/profile
  - Cannot access admin resources

- Admin
  - Can manage users, destinations, bookings, payments, and notifications
  - Can view platform-wide analytics and activity logs

### Enforcement strategy
- Use guards for role-based access
- Use policy/service checks for ownership validation
- Deny by default

---

## 10. Booking Workflow

The booking workflow should reflect the current product flow and remain extensible for the future.

### Booking lifecycle
1. Traveller creates a booking draft from the planner flow
2. System stores selected destinations, places, route preferences, and trip metadata
3. Booking enters a pending state while provider requests are sent
4. Driver and guide requests are created when the traveller selects those services
5. Driver or guide accepts or rejects the request
6. If accepted, booking moves toward confirmation
7. Payment is initiated after the booking is finalized
8. After successful payment, booking becomes confirmed
9. Booking transitions to completed or cancelled based on the trip lifecycle

### Suggested booking statuses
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

### Business rule examples
- A booking may require both cab and guide services depending on the selected plan
- A driver or guide request should be cancellable before acceptance
- A rejected request should trigger a new provider search or fallback flow

---

## 11. Payment Workflow

Payments should be handled through a dedicated payments module with strong validation and idempotency.

### Payment flow
1. Traveller initiates payment for a finalized booking
2. Backend creates a payment order with the gateway provider
3. Frontend receives the order payload and completes the payment flow
4. Backend verifies the payment response and signature
5. Payment status is updated to succeeded or failed
6. Booking status is updated to confirmed when payment succeeds
7. Notifications are sent to traveller, provider, and admin

### Payment states
- initiated
- pending
- succeeded
- failed
- refunded
- cancelled

### Important implementation notes
- Payment creation and verification must be idempotent
- Webhook handling should be implemented for provider callbacks
- Payment failure should not leave the booking in an ambiguous state

---

## 12. Notification Workflow

Notifications should be stored centrally and delivered through a consistent event system.

### Trigger events
- Booking created
- Driver request sent
- Driver accepted or rejected
- Guide request sent
- Guide accepted or rejected
- Payment completed
- Payment failed
- Booking confirmed
- Booking cancelled
- Admin action performed

### Delivery strategy
- Store notification in the notifications collection
- Push to connected clients using WebSocket or SSE for live updates
- Allow frontend polling as fallback for low-complexity deployments

### Notification categories
- booking
- payment
- provider_request
- system
- admin_alert

---

## 13. Event-Driven Design

To keep the platform scalable and maintainable, the backend should use events for cross-module coordination.

### Core events
- booking.created
- booking.provider.requested
- booking.provider.accepted
- booking.provider.rejected
- payment.initiated
- payment.succeeded
- payment.failed
- notification.created

### Benefits
- Keeps modules loosely coupled
- Makes future integrations easier
- Supports retries and auditability

---

## 14. Security and Operational Requirements

### Security
- Input validation and sanitization on every endpoint
- Rate limiting for auth and payment endpoints
- HTTPS only in production
- Secure storage of secrets in environment variables
- Strict CORS policy

### Reliability
- Database indexes for email, role, booking status, payment status, and provider assignment queries
- Retry handling for external services
- Graceful failure handling for payment provider outages

### Observability
- Structured logs for every booking and payment lifecycle event
- Request and response correlation IDs
- Error dashboards and alerting for failures

---

## 15. Recommended Implementation Phases

### Phase 1
- Authentication and authorization
- User and profile management
- Destination and place management
- Basic booking creation flow

### Phase 2
- Provider request workflows for drivers and guides
- Notification system
- Booking status lifecycle

### Phase 3
- Payment integration and verification
- Admin management panel APIs
- Reviews, audit logs, and analytics

---

## 16. Final Architectural Recommendation

The backend should be implemented as a modular, role-aware, event-driven service layer built on Node.js, TypeScript, NestJS, and MongoDB. The most important architectural priorities are:

- Strong authentication and authorization
- Clean booking lifecycle management
- Independent provider request workflows
- Secure payment handling
- Persistent notifications and audit logs

This design will support the current frontend flow while remaining scalable for future production growth.
