# GoTrip API Documentation

## 1. Base URL

Local development:
- http://localhost:5000/api

Production:
- https://<your-backend-domain>/api

## 2. Authentication Model

The API uses JWT bearer tokens.

Headers:
- Authorization: Bearer <access_token>

Core auth endpoints:
- POST /auth/register/traveller
- POST /auth/register/driver
- POST /auth/register/guide
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout
- GET /auth/me

## 3. Primary Resource Groups

### Traveller APIs
- GET /traveller/profile
- PUT /traveller/profile
- GET /traveller/destinations
- GET /traveller/destinations/:id
- GET /traveller/tourist-places
- GET /traveller/tourist-places/:id
- POST /traveller/wishlist
- DELETE /traveller/wishlist/:id
- GET /traveller/wishlist

### Booking and Payment APIs
- POST /bookings
- GET /bookings
- GET /bookings/:bookingId
- POST /bookings/:bookingId/assign-driver
- POST /payments/create-order
- POST /payments/success
- POST /payments/failure
- GET /payments
- GET /payments/:paymentId/invoice
- POST /payments/:paymentId/refund

### Driver APIs
- GET /driver/profile
- GET /driver/availability
- GET /driver/ride-requests
- GET /driver/dashboard
- GET /driver/earnings
- GET /driver/notifications

### Guide APIs
- GET /guide/profile
- GET /guide/availability
- GET /guide/tour-requests
- GET /guide/dashboard
- GET /guide/earnings
- GET /guide/notifications

### Admin APIs
- GET /admin/dashboard
- GET /admin/travellers
- GET /admin/drivers
- GET /admin/guides
- GET /admin/bookings
- GET /admin/payments
- GET /admin/analytics

### Trip and Advanced Features
- POST /trip-planner
- GET /trip-planner/:id
- PUT /trip-planner/:id
- DELETE /trip-planner/:id
- GET /advanced-features/route-visualization
- GET /advanced-features/ai-itinerary-recommendations
- POST /advanced-features/broadcast-location

### Health and Utilities
- GET /health
- POST /uploads

## 4. Response Shape

All endpoints return a standard envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Optional summary message"
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "message": "Human-readable error",
    "statusCode": 400
  }
}
```

## 5. Security Notes

- JWT bearer auth is required for protected routes.
- Role-based authorization is enforced on sensitive endpoints.
- Requests are sanitized and checked for NoSQL injection patterns.
- Rate limiting protects public endpoints from abuse.

## 6. API Testing Notes

The project includes a Postman collection under docs/postman/GOTRIP.postman_collection.json.

## 7. Production Use Notes

Use HTTPS, strong secrets, a mapped CORS origin, a valid MongoDB URI, and provider credentials for maps, payment, and cloud storage integrations.
