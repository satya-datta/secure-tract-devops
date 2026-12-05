const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/testdb';
process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const app = require('../src/app');
const { prisma } = require('../src/config/database');

let server;
let baseUrl;

function stubProperty(target, key, value) {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, {
    configurable: true,
    writable: true,
    value,
  });
  return () => {
    if (descriptor) {
      Object.defineProperty(target, key, descriptor);
    } else {
      delete target[key];
    }
  };
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET / returns API metadata', async () => {
  const res = await fetch(`${baseUrl}/`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.name, 'SecureTrack API');
});

test('GET /api/health reports ok when database responds and 503 when unavailable', async () => {
  const restoreOk = stubProperty(prisma, '$queryRaw', async () => [{ '?column?': 1 }]);
  try {
    const okRes = await fetch(`${baseUrl}/api/health`);
    const okBody = await okRes.json();

    assert.equal(okRes.status, 200);
    assert.equal(okBody.status, 'ok');
    assert.equal(okBody.database, 'connected');
  } finally {
    restoreOk();
  }

  const restoreFail = stubProperty(prisma, '$queryRaw', async () => {
    throw new Error('connection refused');
  });
  try {
    const failRes = await fetch(`${baseUrl}/api/health`);
    const failBody = await failRes.json();

    assert.equal(failRes.status, 503);
    assert.equal(failBody.status, 'degraded');
    assert.equal(failBody.database, 'disconnected');
  } finally {
    restoreFail();
  }
});

test('Protected routes enforce authentication (401) and RBAC (403 / 200)', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/students`);
  assert.equal(unauthRes.status, 401);

  const studentToken = jwt.sign(
    { sub: '11111111-1111-4111-8111-111111111111', email: 'stu@securetrack.edu', role: 'STUDENT' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  const adminToken = jwt.sign(
    { sub: '22222222-2222-4222-8222-222222222222', email: 'adm@securetrack.edu', role: 'ADMIN' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  const restoreUser = stubProperty(prisma, 'user', {
    findUnique: async ({ where }) => {
      if (where.id === '11111111-1111-4111-8111-111111111111') {
        return {
          id: where.id,
          email: 'stu@securetrack.edu',
          firstName: 'Test',
          lastName: 'Student',
          isActive: true,
          role: { name: 'STUDENT' },
          student: { id: '33333333-3333-4333-8333-333333333333' },
        };
      }
      return {
        id: where.id,
        email: 'adm@securetrack.edu',
        firstName: 'Test',
        lastName: 'Admin',
        isActive: true,
        role: { name: 'ADMIN' },
        student: null,
      };
    },
  });

  const restoreStudent = stubProperty(prisma, 'student', {
    findMany: async () => [],
    count: async () => 0,
    groupBy: async () => [],
    aggregate: async () => ({ _avg: { gpa: 0 }, _count: { _all: 0 } }),
  });

  try {
    const stuForbidden = await fetch(`${baseUrl}/api/students`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(stuForbidden.status, 403);

    const stuUsersForbidden = await fetch(`${baseUrl}/api/users`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(stuUsersForbidden.status, 403);

    const adminAllowed = await fetch(`${baseUrl}/api/students`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminBody = await adminAllowed.json();

    assert.equal(adminAllowed.status, 200);
    assert.equal(adminBody.success, true);
    assert.ok(Array.isArray(adminBody.data));
  } finally {
    restoreUser();
    restoreStudent();
  }
});

test('POST /api/auth/login validates request body and unknown routes return 404', async () => {
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' }),
  });
  assert.equal(badLogin.status, 400);

  const notFound = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(notFound.status, 404);
});
