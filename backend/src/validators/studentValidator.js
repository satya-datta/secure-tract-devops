const { z } = require('zod');

const STUDENT_STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'];

const createStudentSchema = z.object({
  studentCode: z
    .string()
    .trim()
    .min(3, 'Student ID code must be at least 3 characters')
    .max(30, 'Student ID code cannot exceed 30 characters')
    .optional(),
  firstName: z.string().trim().min(1, 'First name is required').max(60),
  lastName: z.string().trim().min(1, 'Last name is required').max(60),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  department: z.string().trim().min(2, 'Department is required').max(80),
  semester: z.coerce.number().int().min(1).max(12).default(1),
  gpa: z.coerce.number().min(0).max(4.0).default(0),
  status: z.enum(STUDENT_STATUSES).default('ACTIVE'),
  address: z.string().trim().max(255).optional().or(z.literal('')),
});

const updateStudentSchema = createStudentSchema.partial();

const studentQuerySchema = z.object({
  search: z.string().trim().optional(),
  department: z.string().trim().optional(),
  status: z.enum(STUDENT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const idParamSchema = z.object({
  id: z.string().uuid('Invalid student identifier format'),
});

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  studentQuerySchema,
  idParamSchema,
};

