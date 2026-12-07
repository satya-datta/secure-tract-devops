const announcementService = require('../services/announcementService');
const { AppError } = require('../middleware/errorHandler');

async function getAnnouncements(req, res, next) {
  try {
    const data = await announcementService.listAnnouncements();
    res.status(200).json({ success: true, data });
  } catch (e) { next(e); }
}
async function getAnnouncement(req, res, next) {
  try {
    const data = await announcementService.getAnnouncementById(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (e) { next(e); }
}
async function createAnnouncement(req, res, next) {
  try {
    const data = await announcementService.createAnnouncement(req.body, req.user?.id);
    res.status(201).json({ success: true, message: 'Announcement created.', data });
  } catch (e) { next(e); }
}
async function updateAnnouncement(req, res, next) {
  try {
    const data = await announcementService.updateAnnouncement(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Announcement updated.', data });
  } catch (e) { next(e); }
}
async function deleteAnnouncement(req, res, next) {
  try {
    await announcementService.deleteAnnouncement(req.params.id);
    res.status(200).json({ success: true, message: 'Announcement deleted.' });
  } catch (e) { next(e); }
}
module.exports = { getAnnouncements, getAnnouncement, createAnnouncement, updateAnnouncement, deleteAnnouncement };
