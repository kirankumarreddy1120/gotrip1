const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDriverAvailabilityUpdate } = require('../validators/driverAvailabilityValidator');

test('validateDriverAvailabilityUpdate accepts availability and location fields', () => {
  const result = validateDriverAvailabilityUpdate({
    availability: true,
    latitude: 12.9716,
    longitude: 77.5946
  });

  assert.equal(result.success, true);
  assert.equal(result.data.availability, true);
  assert.equal(result.data.latitude, 12.9716);
  assert.equal(result.data.longitude, 77.5946);
});

test('validateDriverAvailabilityUpdate rejects forbidden fields', () => {
  const result = validateDriverAvailabilityUpdate({
    availability: true,
    email: 'blocked@example.com'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
