const { checkDatabaseConnection } = require('../config/database');
const env = require('../config/env');

async function getHealth(_req, res) {
  try {
    await checkDatabaseConnection();
    res.status(200).json({
      success: true,
      status: 'ok',
      service: 'securetrack-backend',
      environment: env.nodeEnv,
      database: 'connected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      service: 'securetrack-backend',
      environment: env.nodeEnv,
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = {
  getHealth,
};

