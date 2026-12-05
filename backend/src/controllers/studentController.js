const studentService = require('../services/studentService');
const { AppError } = require('../middleware/errorHandler');

async function getStudents(req, res, next) {
  try {
    const result = await studentService.listStudents(req.query);
    res.status(200).json({
      success: true,
      data: result.students,
      pagination: result.pagination,
      stats: result.stats,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyStudent(req, res, next) {
  try {
    const student = await studentService.getMyStudentProfile(req.user.id);
    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

async function getStudent(req, res, next) {
  try {
    const student = await studentService.getStudentById(req.params.id);
    if (req.user.role !== 'ADMIN' && student.userId !== req.user.id) {
      throw new AppError('You do not have permission to view this student record.', 403);
    }
    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const student = await studentService.createStudent(req.body);
    res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    await studentService.deleteStudent(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStudents,
  getMyStudent,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
