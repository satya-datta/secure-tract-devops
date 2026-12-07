const { prisma } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

async function listAnnouncements() {
  return prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
}
async function getAnnouncementById(id) {
  const a = await prisma.announcement.findUnique({ where: { id } });
  if (!a) throw new AppError('Announcement not found.', 404);
  return a;
}
async function createAnnouncement(payload, authorId) {
  return prisma.announcement.create({ data: { ...payload, authorId } });
}
async function updateAnnouncement(id, payload) {
  await getAnnouncementById(id);
  return prisma.announcement.update({ where: { id }, data: payload });
}
async function deleteAnnouncement(id) {
  await getAnnouncementById(id);
  return prisma.announcement.delete({ where: { id } });
}
module.exports = { listAnnouncements, getAnnouncementById, createAnnouncement, updateAnnouncement, deleteAnnouncement };
