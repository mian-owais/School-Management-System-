const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const {
  createExam,
  getAllExams,
  getExamById,
  addResult,
  getStudentResults,
  getExamResults,
} = require('../controllers/examController');

// Create exam (Teacher & Admin)
router.post('/', authenticateToken, authorizeRole(['teacher', 'admin']), createExam);

// Get all exams
router.get('/', authenticateToken, getAllExams);

// Get exam by ID
router.get('/:id', authenticateToken, getExamById);

// Add results (Teacher & Admin)
router.post('/:id/results', authenticateToken, authorizeRole(['teacher', 'admin']), addResult);

// Get student results
router.get('/results/student', authenticateToken, getStudentResults);

// Get exam results
router.get('/:examId/results', authenticateToken, authorizeRole(['teacher', 'admin']), getExamResults);

module.exports = router;
