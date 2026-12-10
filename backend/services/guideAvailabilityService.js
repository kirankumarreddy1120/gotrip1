const { Guide } = require('../models');

async function updateGuideAvailability(userId, updateData) {
  const guide = await Guide.findById(userId);

  if (!guide) {
    const error = new Error('Guide profile not found');
    error.statusCode = 404;
    throw error;
  }

  if (typeof updateData.availability === 'boolean') {
    guide.availability = updateData.availability;
  }

  if (typeof updateData.latitude === 'number') {
    guide.latitude = updateData.latitude;
  }

  if (typeof updateData.longitude === 'number') {
    guide.longitude = updateData.longitude;
  }

  if (typeof updateData.workingHours === 'string') {
    guide.workingHours = updateData.workingHours;
  }

  if (Array.isArray(updateData.languages)) {
    guide.languages = updateData.languages;
  }

  if (typeof updateData.currentLocation === 'string') {
    guide.currentLocation = updateData.currentLocation;
  }

  guide.lastUpdated = new Date();
  await guide.save();

  return guide;
}

module.exports = {
  updateGuideAvailability
};
