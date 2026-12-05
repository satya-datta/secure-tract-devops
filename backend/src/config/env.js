const dotenv = require('dotenv');

dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:5173'];
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.BACKEND_PORT || process.env.PORT || '5000', 10),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
};

if (!env.databaseUrl) {
  throw new Error('Missing required environment variable: DATABASE_URL');
}

if (!env.jwtSecret || env.jwtSecret.length < 16) {
  throw new Error('JWT_SECRET must be configured and at least 16 characters long');
}

module.exports = env;
