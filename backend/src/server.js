const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');
const { prisma } = require('./config/database');

const server = app.listen(env.port, '0.0.0.0', () => {
  logger.info(`SecureTrack backend listening on port ${env.port}`, {
    environment: env.nodeEnv,
  });
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, closing HTTP server and database connections...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Shutdown complete.');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

