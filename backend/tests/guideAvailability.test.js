const test = require('node:test');
const assert = require('node:assert/strict');
const { validateGuideAvailabilityUpdate } = require('../validators/guideAvailabilityValidator');

test('validateGuideAvailabilityUpdate accepts availability and location fields', () => {
  const result = validateGuideAvailabilityUpdate({
    availability: true,
    latitude: 12.9716,
    longitude: 77.5946,
    workingHours: '09:00-18:00',
    languages: ['English', 'Hindi']
  });

  assert.equal(result.success, true);
  assert.equal(result.data.availability, true);
  assert.equal(result.data.latitude, 12.9716);
  assert.equal(result.data.longitude, 77.5946);
  assert.equal(result.data.workingHours, '09:00-18:00');
  assert.deepEqual(result.data.languages, ['English', 'Hindi']);
});

test('validateGuideAvailabilityUpdate rejects forbidden fields', () => {
  const result = validateGuideAvailabilityUpdate({
    availability: true,
    email: 'blocked@example.com'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
