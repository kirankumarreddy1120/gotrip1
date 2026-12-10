const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizePayload, protectAgainstNoSqlInjection } = require('../middlewares/security');
const { validateEnvConfig } = require('../config/env');

test('sanitizePayload strips script tags and trims dangerous input', () => {
  const payload = {
    name: '<script>alert(1)</script> Alice',
    bio: 'Hello <b>world</b>',
    nested: { message: 'Safe text' }
  };

  const sanitized = sanitizePayload(payload);

  assert.equal(sanitized.name, 'Alice');
  assert.equal(sanitized.bio, 'Hello world');
  assert.equal(sanitized.nested.message, 'Safe text');
});

test('protectAgainstNoSqlInjection rejects payloads with Mongo operators', () => {
  const payload = { $where: '1==1', profile: { name: 'Jane' } };

  assert.throws(() => protectAgainstNoSqlInjection(payload), /MongoDB injection/i);
});

test('validateEnvConfig requires secrets in production', () => {
  assert.throws(
    () => validateEnvConfig({ NODE_ENV: 'production', ACCESS_TOKEN_SECRET: '', REFRESH_TOKEN_SECRET: '', MONGO_URI: 'mongodb://localhost/test', CORS_ORIGIN: 'https://example.com' }),
    /ACCESS_TOKEN_SECRET/i
  );
});
