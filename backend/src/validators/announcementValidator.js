const { z } = require('zod');
const { AnnouncementCategory, AnnouncementPriority } = require('@prisma/client');

const createAnnouncementSchema = z.object({
  title: z.string().min(2).max(150),
  message: z.string().min(2).max(2000),
  category: z.enum(['GENERAL', 'EXAM', 'SECURITY', 'DEADLINE']).default('GENERAL'),
  priority: z.enum(['NORMAL', 'IMPORTANT', 'URGENT']).default('NORMAL'),
});

const updateAnnouncementSchema = createAnnouncementSchema.partial();

const idParamSchema = z.object({ id: z.string().uuid() });

module.exports = { createAnnouncementSchema, updateAnnouncementSchema, idParamSchema };
