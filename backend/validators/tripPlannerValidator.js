function validateTripPlanPayload(payload = {}) {
  const errors = [];

  if (!payload.sourceLocation || typeof payload.sourceLocation !== 'string' || !payload.sourceLocation.trim()) {
    errors.push('sourceLocation is required');
  }

  if (!payload.destinationId) {
    errors.push('destinationId is required');
  }

  if (!Array.isArray(payload.selectedTouristPlaces)) {
    errors.push('selectedTouristPlaces must be an array');
  }

  if (errors.length > 0) {
    return {
      success: false,
      message: errors.join(', ')
    };
  }

  return {
    success: true,
    data: {
      sourceLocation: payload.sourceLocation.trim(),
      destinationId: payload.destinationId,
      selectedTouristPlaces: payload.selectedTouristPlaces
    }
  };
}

module.exports = {
  validateTripPlanPayload
};
