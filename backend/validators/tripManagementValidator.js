function validateTripManagementParams(bookingId) {
  if (!bookingId || typeof bookingId !== 'string' || !bookingId.trim()) {
    return {
      success: false,
      message: 'Booking id is required'
    };
  }

  return {
    success: true,
    bookingId: bookingId.trim()
  };
}

module.exports = {
  validateTripManagementParams
};
