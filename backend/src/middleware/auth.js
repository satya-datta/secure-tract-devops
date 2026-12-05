const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { prisma } = require('../config/database');
const { AppError } = require('./errorHandler');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please sign in.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Invalid authorization token.', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch (_err) {
      throw new AppError('Session expired or invalid token. Please sign in again.', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: {
        role: true,
        student: true,
      },
    });

    if (!user) {
      throw new AppError('User account no longer exists.', 401);
    }

    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
    }

    req.user = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role.name,
      isActive: user.isActive,
      studentId: user.student?.id || null,
    };

    next();
  } catch (error) {
    next(error);
  }
}

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}

module.exports = {
  authenticate,
  authorize,
};

