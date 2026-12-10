const test = require('node:test');
const assert = require('node:assert/strict');
const { validateGuideProfileUpdate } = require('../validators/guideProfileValidator');

test('validateGuideProfileUpdate accepts only the allowed guide profile fields', () => {
  const result = validateGuideProfileUpdate({
    fullName: 'Mina Rao',
    phoneNumber: '9876543210',
    languages: ['English', 'Hindi'],
    experience: 8,
    governmentId: 'ID-12345',
    profileImage: 'https://img.example/guide.jpg',
    bio: 'Culture enthusiast'
  });

  assert.equal(result.success, true);
  assert.equal(result.data.name, 'Mina Rao');
  assert.equal(result.data.phone, '9876543210');
  assert.deepEqual(result.data.languages, ['English', 'Hindi']);
  assert.equal(result.data.experience, 8);
  assert.equal(result.data.governmentId, 'ID-12345');
  assert.equal(result.data.profileImage, 'https://img.example/guide.jpg');
  assert.equal(result.data.bio, 'Culture enthusiast');
});

test('validateGuideProfileUpdate rejects forbidden guide fields', () => {
  const result = validateGuideProfileUpdate({
    fullName: 'Mina',
    email: 'blocked@example.com',
    password: 'secret',
    role: 'admin'
  });

  assert.equal(result.success, false);
  assert.match(result.message, /not allowed/i);
});
