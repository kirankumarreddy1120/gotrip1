const express = require('express');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { attachBookingContext } = require('../middlewares/bookingMiddleware');
const { createBookingController, getBookingsController, getBookingController, updateBookingController, deleteBookingController, assignDriverController, assignGuideController, removeDriverController, removeGuideController } = require('../controllers/bookingController');

const router = express.Router();

router.use(authenticate, attachBookingContext);
router.post('/', authorizeRoles('traveller'), createBookingController);
router.delete('/:bookingId', authorizeRoles('traveller'), deleteBookingController);
router.get('/', getBookingsController);
router.get('/:bookingId', getBookingController);
router.put('/:bookingId', updateBookingController);
router.post('/:bookingId/assign-driver', authorizeRoles('admin'), assignDriverController);
router.post('/:bookingId/assign-guide', authorizeRoles('admin'), assignGuideController);
router.delete('/:bookingId/remove-driver', authorizeRoles('admin'), removeDriverController);
router.delete('/:bookingId/remove-guide', authorizeRoles('admin'), removeGuideController);

module.exports = router;
