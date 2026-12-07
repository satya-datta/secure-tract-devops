const express = require('express');
const courseController = require('../controllers/courseController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createCourseSchema, updateCourseSchema, courseQuerySchema, idParamSchema } = require('../validators/courseValidator');

const router = express.Router();
router.use(authenticate);
router.get('/', validate(courseQuerySchema, 'query'), courseController.getCourses);
router.get('/:id', validate(idParamSchema, 'params'), courseController.getCourse);
router.post('/', authorize('ADMIN'), validate(createCourseSchema, 'body'), courseController.createCourse);
router.put('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), validate(updateCourseSchema, 'body'), courseController.updateCourse);
router.delete('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), courseController.deleteCourse);
module.exports = router;
