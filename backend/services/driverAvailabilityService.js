const { Driver } = require('../models');

async function updateDriverAvailability(userId, updateData) {
  const driver = await Driver.findById(userId);

  if (!driver) {
    const error = new Error('Driver profile not found');
    error.statusCode = 404;
    throw error;
  }

  if (typeof updateData.availability === 'boolean') {
    driver.availability = updateData.availability;
  }

  if (typeof updateData.latitude === 'number') {
    driver.latitude = updateData.latitude;
  }

  if (typeof updateData.longitude === 'number') {
    driver.longitude = updateData.longitude;
  }

  if (typeof updateData.currentLocation === 'string') {
    driver.currentLocation = updateData.currentLocation;
  }

  if (typeof updateData.workingStatus === 'string') {
    driver.workingStatus = updateData.workingStatus;
  }

  driver.lastUpdated = new Date();
  await driver.save();

  return driver;
}

module.exports = {
  updateDriverAvailability
};
