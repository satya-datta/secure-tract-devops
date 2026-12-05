const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  userQuerySchema,
  updateUserSchema,
  userIdParamSchema,
} = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', validate(userQuerySchema, 'query'), userController.getUsers);
router.patch(
  '/:id',
  validate(userIdParamSchema, 'params'),
  validate(updateUserSchema, 'body'),
  userController.updateUser
);

module.exports = router;

