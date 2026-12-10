const { Driver } = require('../models');

async function getDriverProfile(userId) {
  const driver = await Driver.findById(userId).select('-password');

  if (!driver) {
    const error = new Error('Driver profile not found');
    error.statusCode = 404;
    throw error;
  }

  return driver;
}

async function updateDriverProfile(userId, updateData) {
  const driver = await Driver.findById(userId);

  if (!driver) {
    const error = new Error('Driver profile not found');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(driver, updateData);
  await driver.save();

  return driver;
}

module.exports = {
  getDriverProfile,
  updateDriverProfile
};
