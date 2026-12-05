const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/testdb';
process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} = require('../src/validators/authValidator');
const {
  createStudentSchema,
  studentQuerySchema,
} = require('../src/validators/studentValidator');
const { updateUserSchema } = require('../src/validators/userValidator');
const { AppError, errorHandler } = require('../src/middleware/errorHandler');

test('registerSchema accepts valid student registration payload', () => {
  const parsed = registerSchema.parse({
    firstName: 'Maya',
    lastName: 'Patel',
    email: 'MAYA.PATEL@SECURETRACK.EDU',
    password: 'StrongPassword1',
    department: 'Cybersecurity',
    semester: '4',
  });

  assert.equal(parsed.email, 'maya.patel@securetrack.edu');
  assert.equal(parsed.semester, 4);
});

test('registerSchema rejects weak passwords without uppercase or numbers', () => {
  assert.throws(
    () =>
      registerSchema.parse({
        firstName: 'Maya',
        lastName: 'Patel',
        email: 'maya@securetrack.edu',
        password: 'weakpassword',
      }),
    (err) => err.name === 'ZodError'
  );
});

test('loginSchema normalizes email and requires password', () => {
  const parsed = loginSchema.parse({
    email: ' ADMIN@SECURETRACK.EDU ',
    password: 'AnyValue123',
  });
  assert.equal(parsed.email, 'admin@securetrack.edu');

  assert.throws(() => loginSchema.parse({ email: 'bad-email', password: '' }));
});

test('changePasswordSchema enforces strong new password', () => {
  assert.throws(() =>
    changePasswordSchema.parse({
      currentPassword: 'OldPassword1',
      newPassword: 'short',
    })
  );
});

test('createStudentSchema validates GPA bounds and defaults', () => {
  const student = createStudentSchema.parse({
    firstName: 'Liam',
    lastName: 'Chen',
    email: 'liam@securetrack.edu',
    department: 'Data Science',
    gpa: 3.9,
    semester: 6,
  });

  assert.equal(student.status, 'ACTIVE');
  assert.equal(student.gpa, 3.9);

  assert.throws(() =>
    createStudentSchema.parse({
      firstName: 'Liam',
      lastName: 'Chen',
      email: 'liam@securetrack.edu',
      department: 'Data Science',
      gpa: 4.5,
    })
  );
});

test('studentQuerySchema parses pagination and filters', () => {
  const query = studentQuerySchema.parse({ search: 'cyber', page: '2', limit: '10' });
  assert.equal(query.page, 2);
  assert.equal(query.limit, 10);
});

test('updateUserSchema requires at least one updatable field', () => {
  assert.throws(() => updateUserSchema.parse({}));
  const valid = updateUserSchema.parse({ isActive: false });
  assert.equal(valid.isActive, false);
});

test('errorHandler maps Prisma P2002 and P2025 errors cleanly', () => {
  const makeRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  const conflictRes = makeRes();
  errorHandler({ code: 'P2002', meta: { target: ['email'] } }, { method: 'POST', originalUrl: '/api/students' }, conflictRes);
  assert.equal(conflictRes.statusCode, 409);
  assert.equal(conflictRes.body.success, false);

  const notFoundRes = makeRes();
  errorHandler({ code: 'P2025' }, { method: 'GET', originalUrl: '/api/students/1' }, notFoundRes);
  assert.equal(notFoundRes.statusCode, 404);

  const appErrRes = makeRes();
  errorHandler(new AppError('Forbidden resource', 403), { method: 'GET', originalUrl: '/api/users' }, appErrRes);
  assert.equal(appErrRes.statusCode, 403);
  assert.equal(appErrRes.body.message, 'Forbidden resource');
});

