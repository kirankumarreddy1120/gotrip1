const { Guide } = require('../models');

async function getGuideProfile(userId) {
  const guide = await Guide.findById(userId).select('-password');

  if (!guide) {
    const error = new Error('Guide profile not found');
    error.statusCode = 404;
    throw error;
  }

  return guide;
}

async function updateGuideProfile(userId, updateData) {
  const guide = await Guide.findById(userId);

  if (!guide) {
    const error = new Error('Guide profile not found');
    error.statusCode = 404;
    throw error;
  }

  Object.assign(guide, updateData);
  await guide.save();

  return guide;
}

module.exports = {
  getGuideProfile,
  updateGuideProfile
};
