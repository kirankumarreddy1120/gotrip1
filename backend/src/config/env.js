require('dotenv').config();

function readEnv(name, fallback) {
  const value = process.env[name];
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? fallback : trimmed;
  }
  return fallback;
}

module.exports = {
  PORT: Number.parseInt(readEnv('PORT', '5000'), 10) || 5000,
  NODE_ENV: readEnv('NODE_ENV', 'development'),
  MONGODB_URI: readEnv('MONGODB_URI', ''),
  JWT_SECRET: readEnv('JWT_SECRET', ''),
  CORS_ORIGIN: readEnv('CORS_ORIGIN', '*')
};
