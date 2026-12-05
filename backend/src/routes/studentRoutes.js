const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createStudentSchema,
  updateStudentSchema,
  studentQuerySchema,
  idParamSchema,
} = require('../validators/studentValidator');

const router = express.Router();

router.use(authenticate);

router.get('/me', studentController.getMyStudent);

router.get('/', authorize('ADMIN'), validate(studentQuerySchema, 'query'), studentController.getStudents);
router.get('/:id', validate(idParamSchema, 'params'), studentController.getStudent);
router.post('/', authorize('ADMIN'), validate(createStudentSchema, 'body'), studentController.createStudent);
router.put(
  '/:id',
  authorize('ADMIN'),
  validate(idParamSchema, 'params'),
  validate(updateStudentSchema, 'body'),
  studentController.updateStudent
);
router.delete('/:id', authorize('ADMIN'), validate(idParamSchema, 'params'), studentController.deleteStudent);

module.exports = router;
