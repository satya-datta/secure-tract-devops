const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const env = require('../config/env');
const { AppError } = require('../middleware/errorHandler');

const BCRYPT_ROUNDS = 12;

function generateStudentCode() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `STU-${year}-${suffix}`;
}

function signToken(user, roleName) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: roleName,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role.name,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    student: user.student || null,
  };
}

async function registerStudent(payload) {
  const existingUser = await prisma.user.findUnique({ where: { email: payload.email } });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const existingStudent = await prisma.student.findUnique({ where: { email: payload.email } });
  if (existingStudent && existingStudent.userId) {
    throw new AppError('A student account with this email already exists.', 409);
  }

  const studentRole = await prisma.role.upsert({
    where: { name: 'STUDENT' },
    update: {},
    create: {
      name: 'STUDENT',
      description: 'Student user with self-service dashboard and profile access',
    },
  });

  const passwordHash = await bcrypt.hash(payload.password, BCRYPT_ROUNDS);

  const createdUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: payload.email,
        passwordHash,
        firstName: payload.firstName,
        lastName: payload.lastName,
        roleId: studentRole.id,
        lastLoginAt: new Date(),
      },
    });

    if (existingStudent) {
      await tx.student.update({
        where: { id: existingStudent.id },
        data: {
          userId: user.id,
          firstName: payload.firstName,
          lastName: payload.lastName,
          phone: payload.phone || existingStudent.phone,
          address: payload.address || existingStudent.address,
        },
      });
    } else {
      await tx.student.create({
        data: {
          studentCode: generateStudentCode(),
          firstName: payload.firstName,
          lastName: payload.lastName,
          email: payload.email,
          phone: payload.phone || null,
          department: payload.department,
          semester: payload.semester,
          gpa: 0,
          status: 'ACTIVE',
          address: payload.address || null,
          userId: user.id,
        },
      });
    }

    return tx.user.findUnique({
      where: { id: user.id },
      include: { role: true, student: true },
    });
  });

  const token = signToken(createdUser, createdUser.role.name);

  return {
    token,
    user: sanitizeUser(createdUser),
  };
}

async function login(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true, student: true },
  });

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Invalid email or password.', 401);
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    include: { role: true, student: true },
  });

  const token = signToken(updatedUser, updatedUser.role.name);

  return {
    token,
    user: sanitizeUser(updatedUser),
  };
}

async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true, student: true },
  });

  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  return sanitizeUser(user);
}

async function updateProfile(userId, payload) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true, student: true },
  });

  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        firstName: payload.firstName,
        lastName: payload.lastName,
      },
    });

    if (user.student) {
      await tx.student.update({
        where: { id: user.student.id },
        data: {
          firstName: payload.firstName,
          lastName: payload.lastName,
          phone: payload.phone === '' ? null : payload.phone ?? user.student.phone,
          address: payload.address === '' ? null : payload.address ?? user.student.address,
        },
      });
    }

    return tx.user.findUnique({
      where: { id: userId },
      include: { role: true, student: true },
    });
  });

  return sanitizeUser(updated);
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 400);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must differ from current password.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

module.exports = {
  registerStudent,
  login,
  getProfile,
  updateProfile,
  changePassword,
};

