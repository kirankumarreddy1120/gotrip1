function validateWishlistPayload(payload = {}) {
  if (!payload.destinationId) {
    return {
      success: false,
      message: 'destinationId is required'
    };
  }

  return {
    success: true,
    destinationId: payload.destinationId
  };
}

module.exports = {
  validateWishlistPayload
};
