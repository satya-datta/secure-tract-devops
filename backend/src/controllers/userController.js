const userService = require('../services/userService');

async function getUsers(req, res, next) {
  try {
    const result = await userService.listUsers(req.query);
    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const updated = await userService.updateUserAccess(req.params.id, req.user.id, req.body);
    res.status(200).json({
      success: true,
      message: 'User access updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUsers,
  updateUser,
};

