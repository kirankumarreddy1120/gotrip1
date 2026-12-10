const { NODE_ENV } = require('../config/env');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePayload(value) {
  if (typeof value === 'string') {
    return value
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayload(item));
  }

  if (value && typeof value === 'object') {
    return Object.entries(value).reduce((acc, [key, entryValue]) => {
      acc[key] = sanitizePayload(entryValue);
      return acc;
    }, {});
  }

  return value;
}

function protectAgainstNoSqlInjection(payload) {
  const forbiddenKeys = ['$where', '$gt', '$gte', '$lt', '$lte', '$ne', '$nin', '$or', '$and', '$nor', '$not'];
  const inspect = (current, path = '$') => {
    if (Array.isArray(current)) {
      current.forEach((item, index) => inspect(item, `${path}[${index}]`));
      return;
    }

    if (current && typeof current === 'object') {
      Object.keys(current).forEach((key) => {
        if (forbiddenKeys.includes(key)) {
          throw new Error(`MongoDB injection detected at ${path}`);
        }
        inspect(current[key], `${path}.${key}`);
      });
    }
  };

  inspect(payload);
  return payload;
}

function validateRequestBody(req, res, next) {
  try {
    protectAgainstNoSqlInjection(req.body || {});
    req.body = sanitizePayload(req.body || {});
    next();
  } catch (error) {
    return res.status(400).json({ success: false, error: { message: error.message } });
  }
}

function validateQuery(req, res, next) {
  try {
    protectAgainstNoSqlInjection(req.query || {});
    req.query = sanitizePayload(req.query || {});
    next();
  } catch (error) {
    return res.status(400).json({ success: false, error: { message: error.message } });
  }
}

function validateParams(req, res, next) {
  try {
    protectAgainstNoSqlInjection(req.params || {});
    req.params = sanitizePayload(req.params || {});
    next();
  } catch (error) {
    return res.status(400).json({ success: false, error: { message: error.message } });
  }
}

function sanitizeOutput(value) {
  return escapeHtml(value);
}

function createRateLimitWindow({ windowMs = 15 * 60 * 1000, maxRequests = 200, message = 'Too many requests' } = {}) {
  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const window = req.app.locals.rateLimitState || new Map();
    const current = window.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > current.resetAt) {
      current.count = 0;
      current.resetAt = now + windowMs;
    }

    current.count += 1;

    if (current.count > maxRequests) {
      return res.status(429).json({ success: false, error: { message } });
    }

    window.set(key, current);
    req.app.locals.rateLimitState = window;
    next();
  };
}

module.exports = {
  escapeHtml,
  sanitizePayload,
  protectAgainstNoSqlInjection,
  validateRequestBody,
  validateQuery,
  validateParams,
  sanitizeOutput,
  createRateLimitWindow
};
