const { Traveller } = require('../models');

async function getTravellerProfile(userId) {
  const traveller = await Traveller.findById(userId).select('-password');

  if (!traveller) {
    const error = new Error('Traveller profile not found');
    error.statusCode = 404;
    throw error;
  }

  return traveller;
}

async function updateTravellerProfile(userId, updateData) {
  const traveller = await Traveller.findById(userId);

  if (!traveller) {
    const error = new Error('Traveller profile not found');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(traveller, updateData);
  await traveller.save();

  return traveller;
}

module.exports = {
  getTravellerProfile,
  updateTravellerProfile
};
