const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
  enrollStudent,
  removeStudent,
} = require('../controllers/classController');

// Get all classes
router.get('/', authenticateToken, getAllClasses);

// Get class by ID
router.get('/:id', authenticateToken, getClassById);

// Create class (Admin & Teacher)
router.post('/', authenticateToken, authorizeRole(['admin', 'teacher']), createClass);

// Update class (Admin & Teacher)
router.put('/:id', authenticateToken, authorizeRole(['admin', 'teacher']), updateClass);

// Delete class (Admin only)
router.delete('/:id', authenticateToken, authorizeRole(['admin']), deleteClass);

// Enroll student
router.post('/enroll/student', authenticateToken, authorizeRole(['admin', 'teacher']), enrollStudent);

// Remove student
router.post('/remove/student', authenticateToken, authorizeRole(['admin', 'teacher']), removeStudent);

module.exports = router;
