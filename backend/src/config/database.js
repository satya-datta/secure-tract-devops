const { PrismaClient } = require('@prisma/client');
const env = require('./env');

const prisma = new PrismaClient({
  log: env.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
});

async function checkDatabaseConnection() {
  await prisma.$queryRaw`SELECT 1`;
  return true;
}

module.exports = {
  prisma,
  checkDatabaseConnection,
};

