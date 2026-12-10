const jwt = require('jsonwebtoken');
const { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL, NODE_ENV } = require('../config/env');

const JWT_OPTIONS = {
  algorithm: 'HS256',
  issuer: 'gotrip',
  audience: 'gotrip-client'
};

function signToken(payload, type) {
  const secret = type === 'refresh' ? REFRESH_TOKEN_SECRET : ACCESS_TOKEN_SECRET;
  const expiresIn = type === 'refresh' ? REFRESH_TOKEN_TTL : ACCESS_TOKEN_TTL;

  return jwt.sign(payload, secret, { ...JWT_OPTIONS, expiresIn });
}

function createAccessToken(user) {
  return signToken({ sub: user._id, role: user.role, model: user.model || 'Traveller' }, 'access');
}

function createRefreshToken(user) {
  return signToken({ sub: user._id, role: user.role, model: user.model || 'Traveller' }, 'refresh');
}

function verifyToken(token, secret) {
  const baseOptions = { algorithms: ['HS256'] };

  try {
    return jwt.verify(token, secret, { ...JWT_OPTIONS, ...baseOptions });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' && /issuer|audience/i.test(error.message)) {
      return jwt.verify(token, secret, baseOptions);
    }

    throw error;
  }
}

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, error: { message: 'Authentication token missing' } });
    }

    const payload = verifyToken(token, ACCESS_TOKEN_SECRET);
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, error: { message: 'Invalid or expired token' } });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: 'Authentication required' } });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: { message: 'Forbidden' } });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles,
  createAccessToken,
  createRefreshToken,
  signToken,
  verifyToken,
  JWT_OPTIONS
};
