const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const { CORS_ORIGIN, NODE_ENV } = require('./config/env');
const requestLogger = require('./middlewares/requestLogger');
const { createRateLimitWindow, validateParams, validateQuery, validateRequestBody } = require('./middlewares/security');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const travellerRoutes = require('./routes/traveller');
const driverRoutes = require('./routes/driver');
const guideRoutes = require('./routes/guide');
const guideAvailabilityRoutes = require('./routes/guideAvailability');
const guideTourRequestsRoutes = require('./routes/guideTourRequests');
const guideRequestActionsRoutes = require('./routes/guideRequestActions');
const guideTourManagementRoutes = require('./routes/guideTourManagement');
const guideDashboardRoutes = require('./routes/guideDashboard');
const guideEarningsRoutes = require('./routes/guideEarnings');
const guideNotificationsRoutes = require('./routes/guideNotifications');
const driverAvailabilityRoutes = require('./routes/driverAvailability');
const driverRideRequestsRoutes = require('./routes/driverRideRequests');
const bookingRoutes = require('./routes/booking');
const bookingDashboardRoutes = require('./routes/bookingDashboard');
const bookingAnalyticsRoutes = require('./routes/bookingAnalytics');
const paymentRoutes = require('./routes/payment');
const rideActionsRoutes = require('./routes/rideActions');
const tripManagementRoutes = require('./routes/tripManagement');
const driverDashboardRoutes = require('./routes/driverDashboard');
const driverEarningsRoutes = require('./routes/driverEarnings');
const driverNotificationsRoutes = require('./routes/driverNotifications');
const tripPlannerRoutes = require('./routes/tripPlanner');
const travellerDashboardRoutes = require('./routes/travellerDashboard');
const paymentDashboardRoutes = require('./routes/paymentDashboard');
const notificationsRoutes = require('./routes/notifications');
const pushTokenRoutes = require('./routes/pushTokens');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/uploads');
const advancedFeatureRoutes = require('./routes/advancedFeatures');
const logsRoutes = require('./routes/logs');

const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  skip: () => NODE_ENV === 'development',
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many requests, please try again later.' } }
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:']
      }
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(limiter);
app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? [
      'http://127.0.0.1:5173',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://localhost:3000'
    ] : CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(requestLogger);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
if (NODE_ENV !== 'development') {
  app.use(createRateLimitWindow({ windowMs: 15 * 60 * 1000, maxRequests: 300 }));
}
app.use(validateRequestBody);
app.use(validateQuery);
app.use(validateParams);

if (NODE_ENV === 'production') {
  app.disable('x-powered-by');
}

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'GoTrip API is running'
  });
});

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/traveller', travellerRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/guide', guideRoutes);
app.use('/api/guide/availability', guideAvailabilityRoutes);
app.use('/api/guide/tour-requests', guideTourRequestsRoutes);
app.use('/api/guide/request', guideRequestActionsRoutes);
app.use('/api/guide/tour', guideTourManagementRoutes);
app.use('/api/guide/dashboard', guideDashboardRoutes);
app.use('/api/guide/earnings', guideEarningsRoutes);
app.use('/api/guide/notifications', guideNotificationsRoutes);
app.use('/api/driver/availability', driverAvailabilityRoutes);
app.use('/api/driver/ride-requests', driverRideRequestsRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/bookings/dashboard', bookingDashboardRoutes);
app.use('/api/bookings/analytics', bookingAnalyticsRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/payments/dashboard', paymentDashboardRoutes);
app.use('/api/driver/ride', rideActionsRoutes);
app.use('/api/driver/trip', tripManagementRoutes);
app.use('/api/driver/dashboard', driverDashboardRoutes);
app.use('/api/driver/earnings', driverEarningsRoutes);
app.use('/api/driver/notifications', driverNotificationsRoutes);
app.use('/api/trip-planner', tripPlannerRoutes);
app.use('/api/traveller/dashboard', travellerDashboardRoutes);
app.use('/api/traveller/notifications', notificationsRoutes);
app.use('/api/push-tokens', pushTokenRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/advanced-features', advancedFeatureRoutes);
app.use('/api/logs', logsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
