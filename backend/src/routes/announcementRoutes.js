const express = require('express');
const c = require('../controllers/announcementController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createAnnouncementSchema, updateAnnouncementSchema, idParamSchema } = require('../validators/announcementValidator');

const router = express.Router();
router.use(authenticate);
router.get('/', c.getAnnouncements);
router.get('/:id', validate(idParamSchema, 'params'), c.getAnnouncement);
router.post('/', authorize('ADMIN'), validate(createAnnouncementSchema, 'body'), c.createAnnouncement);
router.put('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), validate(updateAnnouncementSchema, 'body'), c.updateAnnouncement);
router.delete('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), c.deleteAnnouncement);
module.exports = router;
