const { prisma } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

function generateStudentCode() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `STU-${year}-${suffix}`;
}

async function listStudents({ search, department, status, page = 1, limit = 20 }) {
  const where = {};

  if (department) {
    where.department = { equals: department, mode: 'insensitive' };
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { studentCode: { contains: search, mode: 'insensitive' } },
      { department: { contains: search, mode: 'insensitive' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [students, total, statusCounts, departmentGroups, avgGpaResult] = await Promise.all([
    prisma.student.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.student.count({ where }),
    prisma.student.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.student.groupBy({
      by: ['department'],
      _count: { _all: true },
      orderBy: { _count: { department: 'desc' } },
    }),
    prisma.student.aggregate({
      _avg: { gpa: true },
      _count: { _all: true },
    }),
  ]);

  const activeCount = statusCounts.find((s) => s.status === 'ACTIVE')?._count._all || 0;

  return {
    students,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    stats: {
      totalStudents: avgGpaResult._count._all,
      activeStudents: activeCount,
      departmentCount: departmentGroups.length,
      averageGpa: Number((avgGpaResult._avg.gpa || 0).toFixed(2)),
      departments: departmentGroups.map((group) => ({
        department: group.department,
        count: group._count._all,
      })),
    },
  };
}

async function getStudentById(id) {
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) {
    throw new AppError('Student not found.', 404);
  }
  return student;
}

async function getMyStudentProfile(userId) {
  const student = await prisma.student.findUnique({
    where: { userId },
  });

  if (!student) {
    throw new AppError('No student profile is linked to this account.', 404);
  }

  return student;
}

async function createStudent(payload) {
  const studentCode = payload.studentCode || generateStudentCode();
  return prisma.student.create({
    data: {
      studentCode,
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone || null,
      department: payload.department,
      semester: payload.semester,
      gpa: payload.gpa,
      status: payload.status,
      address: payload.address || null,
    },
  });
}

async function updateStudent(id, payload) {
  await getStudentById(id);
  const data = { ...payload };
  if (data.phone === '') data.phone = null;
  if (data.address === '') data.address = null;

  return prisma.student.update({
    where: { id },
    data,
  });
}

async function deleteStudent(id) {
  await getStudentById(id);
  return prisma.student.delete({ where: { id } });
}

module.exports = {
  listStudents,
  getStudentById,
  getMyStudentProfile,
  createStudent,
  updateStudent,
  deleteStudent,
};
