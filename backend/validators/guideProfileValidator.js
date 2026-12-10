function validateGuideProfileUpdate(payload = {}) {
  const allowedFields = ['fullName', 'phoneNumber', 'languages', 'experience', 'governmentId', 'profileImage', 'bio'];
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

  if (Array.isArray(payload.languages)) {
    update.languages = payload.languages.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim());
  }

  if (typeof payload.experience === 'number' && Number.isFinite(payload.experience)) {
    update.experience = payload.experience;
  }

  if (typeof payload.governmentId === 'string' && payload.governmentId.trim()) {
    update.governmentId = payload.governmentId.trim();
  }

  if (typeof payload.profileImage === 'string' && payload.profileImage.trim()) {
    update.profileImage = payload.profileImage.trim();
  }

  if (typeof payload.bio === 'string') {
    update.bio = payload.bio.trim();
  }

  return {
    success: true,
    data: update
  };
}

module.exports = {
  validateGuideProfileUpdate
};
