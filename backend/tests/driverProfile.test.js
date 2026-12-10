const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverProfileUpdate } = require('../validators/driverProfileValidator');

test('validateDriverProfileUpdate accepts only the allowed driver profile fields', () => {
  const result = validateDriverProfileUpdate({
    fullName: 'Nina Carter',
    phoneNumber: '9998887777',
    vehicleNumber: 'KA-01-1234',
    vehicleType: 'Sedan',
    licenseNumber: 'DL-123456',
    profileImage: 'https://img.example/driver.jpg'
  });

  assert.equal(result.success, true);
  assert.equal(result.data.name, 'Nina Carter');
  assert.equal(result.data.phone, '9998887777');
  assert.equal(result.data.vehicleNumber, 'KA-01-1234');
  assert.equal(result.data.vehicleType, 'Sedan');
  assert.equal(result.data.licenseNumber, 'DL-123456');
  assert.equal(result.data.profilePhoto, 'https://img.example/driver.jpg');
});

test('validateDriverProfileUpdate rejects forbidden driver fields', () => {
  const result = validateDriverProfileUpdate({
    fullName: 'Nina',
    email: 'blocked@example.com',
    password: 'secret',
    role: 'admin'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
