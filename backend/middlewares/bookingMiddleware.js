function attachBookingContext(req, res, next) {
  req.bookingContext = {
    actorRole: req.user?.role || 'unknown',
    actorId: req.user?.sub || null
  };
  next();
}

module.exports = {
  attachBookingContext
};
