function validateDriverProfileUpdate(payload = {}) {
  const allowedFields = ['fullName', 'phoneNumber', 'vehicleNumber', 'vehicleType', 'licenseNumber', 'profileImage'];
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

  if (typeof payload.vehicleNumber === 'string' && payload.vehicleNumber.trim()) {
    update.vehicleNumber = payload.vehicleNumber.trim();
  }

  if (typeof payload.vehicleType === 'string' && payload.vehicleType.trim()) {
    update.vehicleType = payload.vehicleType.trim();
  }

  if (typeof payload.licenseNumber === 'string' && payload.licenseNumber.trim()) {
    update.licenseNumber = payload.licenseNumber.trim();
  }

  if (typeof payload.profileImage === 'string' && payload.profileImage.trim()) {
    update.profilePhoto = payload.profileImage.trim();
  }

  return {
    success: true,
    data: update
  };
}

module.exports = {
  validateDriverProfileUpdate
};
