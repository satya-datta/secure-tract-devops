const { z } = require('zod');

const createCourseSchema = z.object({
  code: z.string().min(2).max(20),
  title: z.string().min(2).max(120),
  department: z.string().min(2).max(80),
  credits: z.number().int().min(1).max(10).default(3),
  instructor: z.string().min(2).max(120),
  semester: z.number().int().min(1).max(12).default(1),
  maxCapacity: z.number().int().min(1).max(500).default(40),
});

const updateCourseSchema = createCourseSchema.partial();

const courseQuerySchema = z.object({
  search: z.string().optional(),
  department: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const idParamSchema = z.object({ id: z.string().uuid() });

module.exports = { createCourseSchema, updateCourseSchema, courseQuerySchema, idParamSchema };
