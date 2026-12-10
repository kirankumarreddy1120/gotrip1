const { validateBookingPayload, validateBookingId, validateBookingCancellation, validateBookingHistoryQuery } = require('../validators/bookingValidator');
const { createBooking, listBookings, getBookingById, updateBooking, cancelBooking, assignDriverToBooking, assignGuideToBooking, removeDriverFromBooking, removeGuideFromBooking } = require('../services/bookingService');

async function createBookingController(req, res, next) {
  try {
    const payload = {
      ...req.body,
      traveller: req.user?.sub
    };

    const validation = validateBookingPayload(payload);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await createBooking(payload);
    return res.status(201).json({
      success: true,
      data: {
        booking,
        summary: {
          totalTouristPlaces: booking.selectedTouristPlaces?.length || 0,
          totalDistance: booking.totalDistance || 0,
          estimatedTravelTime: booking.estimatedTime || '0h',
          travelDays: booking.totalDays || 0,
          cabCharges: booking.cabCharges,
          guideCharges: booking.guideCharges,
          tourCharges: booking.tourCharges,
          entryFees: booking.entryFees || 0,
          gst: booking.gst,
          discount: booking.discount || 0,
          grandTotal: booking.grandTotal
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getBookingsController(req, res, next) {
  try {
    const validation = validateBookingHistoryQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const result = await listBookings({
      traveller: req.user?.sub,
      ...(validation.filter.status ? { status: validation.filter.status } : {}),
      ...(validation.filter.search ? {
        $or: [
          { destination: { $regex: validation.filter.search, $options: 'i' } },
          { source: { $regex: validation.filter.search, $options: 'i' } },
          { bookingId: { $regex: validation.filter.search, $options: 'i' } }
        ]
      } : {}),
      ...(validation.filter.dateRange?.startDate || validation.filter.dateRange?.endDate ? {
        travelStartDate: {
          ...(validation.filter.dateRange?.startDate ? { $gte: new Date(validation.filter.dateRange.startDate) } : {}),
          ...(validation.filter.dateRange?.endDate ? { $lte: new Date(validation.filter.dateRange.endDate) } : {})
        }
      } : {})
    }, {
      page: validation.pagination.page,
      limit: validation.pagination.limit,
      sortBy: validation.sort.sortBy,
      sortOrder: validation.sort.sortOrder
    });

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
      statistics: result.statistics
    });
  } catch (error) {
    return next(error);
  }
}

async function getBookingController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await getBookingById(validation.bookingId);
    return res.status(200).json({
      success: true,
      data: {
        ...booking,
        summary: {
          totalTouristPlaces: booking.selectedTouristPlaces?.length || 0,
          totalDistance: booking.tripDuration?.totalDistance || 0,
          estimatedTravelTime: booking.tripDuration?.estimatedTime || '0h',
          travelDays: booking.tripDuration?.totalDays || 0,
          cabCharges: booking.tripCost?.cabCharges || 0,
          guideCharges: booking.tripCost?.guideCharges || 0,
          tourCharges: booking.tripCost?.tourCharges || 0,
          entryFees: booking.entryFees || 0,
          gst: booking.tripCost?.gst || 0,
          discount: booking.discount || 0,
          grandTotal: booking.tripCost?.grandTotal || 0
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function updateBookingController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await updateBooking(validation.bookingId, req.body);
    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function deleteBookingController(req, res, next) {
  try {
    const validation = validateBookingCancellation(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const result = await cancelBooking(validation.bookingId, req.user?.sub);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return next(error);
  }
}

async function assignDriverController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await assignDriverToBooking(validation.bookingId, req.body.driverId);
    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function assignGuideController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await assignGuideToBooking(validation.bookingId, req.body.guideId);
    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function removeDriverController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await removeDriverFromBooking(validation.bookingId);
    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

async function removeGuideController(req, res, next) {
  try {
    const validation = validateBookingId(req.params.bookingId);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const booking = await removeGuideFromBooking(validation.bookingId);
    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBookingController,
  getBookingsController,
  getBookingController,
  updateBookingController,
  deleteBookingController,
  assignDriverController,
  assignGuideController,
  removeDriverController,
  removeGuideController
};
