const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { ACCESS_TOKEN_SECRET } = require('../config/env');

test('authenticate attaches the decoded user payload to req', async () => {
  const token = jwt.sign({ sub: 'user-1', role: 'traveller', model: 'Traveller' }, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };

  let nextCalled = false;
  await new Promise((resolve) => {
    authenticate(req, res, () => {
      nextCalled = true;
      resolve();
    });
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.role, 'traveller');
  assert.equal(req.user.sub, 'user-1');
});

test('authorizeRoles blocks users without the required role', () => {
  const req = { user: { role: 'traveller' } };
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };

  let nextCalled = false;
  const middleware = authorizeRoles('admin');
  middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.payload.success, false);
});
