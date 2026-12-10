function validateTravellerProfileUpdate(payload = {}) {
  const allowedFields = ['fullName', 'phoneNumber', 'profilePicture', 'preferredLanguage', 'bio'];
  const forbiddenFields = Object.keys(payload).filter((field) => !allowedFields.includes(field));

  if (forbiddenFields.length > 0) {
    return {
      success: false,
      message: `Fields not allowed: ${forbiddenFields.join(', ')}`
    };
  }

  const update = {};

  if (typeof payload.fullName === 'string' && payload.fullName.trim()) {
    update.name = payload.fullName.trim();
  }

  if (typeof payload.phoneNumber === 'string' && payload.phoneNumber.trim()) {
    update.phone = payload.phoneNumber.trim();
  }

  if (typeof payload.profilePicture === 'string' && payload.profilePicture.trim()) {
    update.profileImage = payload.profilePicture.trim();
  }

  if (typeof payload.preferredLanguage === 'string' && payload.preferredLanguage.trim()) {
    update.preferredLanguage = payload.preferredLanguage.trim();
  }

  if (typeof payload.bio === 'string') {
    update.bio = payload.bio.trim();
  }

  return {
    success: true,
    data: update,
    ...update
  };
}

module.exports = {
  validateTravellerProfileUpdate
};
