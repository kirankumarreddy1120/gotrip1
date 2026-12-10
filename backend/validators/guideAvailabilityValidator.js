function validateGuideAvailabilityUpdate(payload = {}) {
  const allowedFields = ['availability', 'latitude', 'longitude', 'workingHours', 'languages', 'currentLocation'];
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

  if (typeof payload.workingHours === 'string' && payload.workingHours.trim()) {
    update.workingHours = payload.workingHours.trim();
  }

  if (Array.isArray(payload.languages)) {
    update.languages = payload.languages.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim());
  }

  if (typeof payload.currentLocation === 'string' && payload.currentLocation.trim()) {
    update.currentLocation = payload.currentLocation.trim();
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
  validateGuideAvailabilityUpdate
};
