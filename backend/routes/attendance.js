const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const {
  markAttendance,
  getStudentAttendance,
  getClassAttendance,
  getAttendanceReport,
} = require('../controllers/attendanceController');

// Mark attendance (Teacher only)
router.post('/mark', authenticateToken, authorizeRole(['teacher']), markAttendance);

// Get student attendance
router.get('/student', authenticateToken, getStudentAttendance);

// Get class attendance for a specific date
router.get('/class', authenticateToken, authorizeRole(['teacher']), getClassAttendance);

// Get attendance report
router.get('/report/class', authenticateToken, authorizeRole(['teacher', 'admin']), getAttendanceReport);

const { markTeacherAttendance, getTeachersAttendance } = require('../controllers/attendanceController');
router.post('/teacher', authenticateToken, authorizeRole(['admin']), markTeacherAttendance);
router.get('/teacher', authenticateToken, authorizeRole(['admin']), getTeachersAttendance);

module.exports = router;
