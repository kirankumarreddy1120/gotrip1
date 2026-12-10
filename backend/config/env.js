require('dotenv').config();

function validateEnvConfig(overrides = {}) {
  const mongodbUri = process.env.MONGODB_URI || '';
  const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || '';
  const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET || accessTokenSecret;

  const env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: Number(process.env.PORT) || 5000,
    MONGODB_URI: mongodbUri,
    ACCESS_TOKEN_SECRET: accessTokenSecret,
    REFRESH_TOKEN_SECRET: refreshTokenSecret,
    ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
    REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || '30d',
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
    COOKIE_SECURE: process.env.COOKIE_SECURE === 'true',
    ...overrides
  };

  const isProduction = env.NODE_ENV === 'production';
  if (isProduction) {
    if (!env.ACCESS_TOKEN_SECRET || env.ACCESS_TOKEN_SECRET.includes('change-me') || env.ACCESS_TOKEN_SECRET.includes('dev-secret')) {
      throw new Error('ACCESS_TOKEN_SECRET must be set to a strong value in production');
    }

    if (!env.REFRESH_TOKEN_SECRET || env.REFRESH_TOKEN_SECRET.includes('change-me') || env.REFRESH_TOKEN_SECRET.includes('dev-secret')) {
      throw new Error('REFRESH_TOKEN_SECRET must be set to a strong value in production');
    }

    if (!env.MONGODB_URI) {
      throw new Error('MONGODB_URI must be set in production');
    }
  }

  return env;
}

module.exports = validateEnvConfig();
module.exports.validateEnvConfig = validateEnvConfig;
