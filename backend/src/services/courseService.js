const { prisma } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

async function listCourses({ search, department, page = 1, limit = 20 }) {
  const where = {};
  if (department) where.department = { equals: department, mode: 'insensitive' };
  if (search) {
    where.OR = [
      { code: { contains: search, mode: 'insensitive' } },
      { title: { contains: search, mode: 'insensitive' } },
      { department: { contains: search, mode: 'insensitive' } },
      { instructor: { contains: search, mode: 'insensitive' } },
    ];
  }
  const skip = (page - 1) * limit;
  const [courses, total] = await Promise.all([
    prisma.course.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.course.count({ where }),
  ]);
  return { courses, pagination: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

async function getCourseById(id) {
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) throw new AppError('Course not found.', 404);
  return course;
}

async function createCourse(payload) {
  return prisma.course.create({ data: payload });
}

async function updateCourse(id, payload) {
  await getCourseById(id);
  return prisma.course.update({ where: { id }, data: payload });
}

async function deleteCourse(id) {
  await getCourseById(id);
  return prisma.course.delete({ where: { id } });
}

module.exports = { listCourses, getCourseById, createCourse, updateCourse, deleteCourse };
