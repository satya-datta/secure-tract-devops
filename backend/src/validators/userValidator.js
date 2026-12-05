const { z } = require('zod');

const userQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(['ADMIN', 'STUDENT']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const updateUserSchema = z
  .object({
    role: z.enum(['ADMIN', 'STUDENT']).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => data.role !== undefined || data.isActive !== undefined, {
    message: 'Provide at least one field to update (role or isActive)',
  });

const userIdParamSchema = z.object({
  id: z.string().uuid('Invalid user identifier format'),
});

module.exports = {
  userQuerySchema,
  updateUserSchema,
  userIdParamSchema,
};

