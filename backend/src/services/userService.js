const { prisma } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

async function listUsers({ search, role, page = 1, limit = 20 }) {
  const where = {};

  if (role) {
    where.role = { name: role };
  }

  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { name: true } },
        student: {
          select: {
            id: true,
            studentCode: true,
            department: true,
            status: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users: users.map((u) => ({
      ...u,
      role: u.role.name,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function updateUserAccess(targetUserId, actingUserId, payload) {
  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: { role: true },
  });

  if (!targetUser) {
    throw new AppError('User not found.', 404);
  }

  if (targetUserId === actingUserId) {
    if (payload.isActive === false) {
      throw new AppError('You cannot deactivate your own administrator account.', 400);
    }
    if (payload.role && payload.role !== targetUser.role.name) {
      throw new AppError('You cannot change your own role.', 400);
    }
  }

  const updateData = {};

  if (payload.isActive !== undefined) {
    updateData.isActive = payload.isActive;
  }

  if (payload.role) {
    const roleRecord = await prisma.role.upsert({
      where: { name: payload.role },
      update: {},
      create: { name: payload.role },
    });
    updateData.roleId = roleRecord.id;
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      role: { select: { name: true } },
      student: {
        select: {
          id: true,
          studentCode: true,
          department: true,
          status: true,
        },
      },
    },
  });

  return {
    ...updated,
    role: updated.role.name,
  };
}

module.exports = {
  listUsers,
  updateUserAccess,
};

