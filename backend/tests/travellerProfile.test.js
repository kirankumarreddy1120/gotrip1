const test = require('node:test');
const assert = require('node:assert/strict');
const { validateTravellerProfileUpdate } = require('../validators/travellerProfileValidator');

test('validateTravellerProfileUpdate accepts only the allowed profile fields', () => {
  const result = validateTravellerProfileUpdate({
    fullName: 'Ada Lovelace',
    phoneNumber: '9876543210',
    profilePicture: 'https://img.example/profile.jpg',
    preferredLanguage: 'English',
    bio: 'Travel enthusiast'
  });

  assert.equal(result.name, 'Ada Lovelace');
  assert.equal(result.phone, '9876543210');
  assert.equal(result.profileImage, 'https://img.example/profile.jpg');
  assert.equal(result.preferredLanguage, 'English');
  assert.equal(result.bio, 'Travel enthusiast');
});

test('validateTravellerProfileUpdate rejects forbidden fields', () => {
  const result = validateTravellerProfileUpdate({
    fullName: 'Ada',
    email: 'blocked@example.com',
    password: 'secret'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
