function validateDriverAvailabilityUpdate(payload = {}) {
  const allowedFields = ['availability', 'latitude', 'longitude', 'currentLocation', 'workingStatus'];
  const forbiddenFields = Object.keys(payload).filter((field) => !allowedFields.includes(field));

  if (forbiddenFields.length > 0) {
    return {
      success: false,
      message: `Fields not allowed: ${forbiddenFields.join(', ')}`
    };
  }

  const update = {};

  if (typeof payload.availability === 'boolean') {
    update.availability = payload.availability;
  }

  if (typeof payload.latitude === 'number') {
    update.latitude = payload.latitude;
  }

  if (typeof payload.longitude === 'number') {
    update.longitude = payload.longitude;
  }

  if (typeof payload.currentLocation === 'string' && payload.currentLocation.trim()) {
    update.currentLocation = payload.currentLocation.trim();
  }

  if (typeof payload.workingStatus === 'string' && payload.workingStatus.trim()) {
    update.workingStatus = payload.workingStatus.trim();
  }

  if (Object.keys(update).length === 0) {
    return {
      success: false,
      message: 'At least one valid field is required'
    };
  }

  return {
    success: true,
    data: update
  };
}

module.exports = {
  validateDriverAvailabilityUpdate
};
