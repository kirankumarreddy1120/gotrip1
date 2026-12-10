function attachPaymentContext(req, res, next) {
  req.paymentContext = {
    actorRole: req.user?.role || 'unknown',
    actorId: req.user?.sub || null
  };
  next();
}

module.exports = {
  attachPaymentContext
};
