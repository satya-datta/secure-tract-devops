const courseService = require('../services/courseService');
const { AppError } = require('../middleware/errorHandler');

async function getCourses(req, res, next) {
  try {
    const result = await courseService.listCourses(req.query);
    res.status(200).json({ success: true, data: result.courses, pagination: result.pagination });
  } catch (e) { next(e); }
}
async function getCourse(req, res, next) {
  try {
    const course = await courseService.getCourseById(req.params.id);
    res.status(200).json({ success: true, data: course });
  } catch (e) { next(e); }
}
async function createCourse(req, res, next) {
  try {
    const course = await courseService.createCourse(req.body);
    res.status(201).json({ success: true, message: 'Course created.', data: course });
  } catch (e) { next(e); }
}
async function updateCourse(req, res, next) {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Course updated.', data: course });
  } catch (e) { next(e); }
}
async function deleteCourse(req, res, next) {
  try {
    await courseService.deleteCourse(req.params.id);
    res.status(200).json({ success: true, message: 'Course deleted.' });
  } catch (e) { next(e); }
}

module.exports = { getCourses, getCourse, createCourse, updateCourse, deleteCourse };
