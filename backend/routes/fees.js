const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const {
  createFee,
  getStudentFees,
  recordPayment,
  getClassFees,
  getPendingFeesReport,
} = require('../controllers/feeController');

// Create fee record (Admin & Finance)
router.post('/', authenticateToken, authorizeRole(['admin']), createFee);

// Get student fees
router.get('/student', authenticateToken, getStudentFees);

// Get class fees
router.get('/class', authenticateToken, authorizeRole(['admin', 'teacher']), getClassFees);

// Record payment
router.post('/payment/record', authenticateToken, recordPayment);

// Get pending fees report
router.get('/report/pending', authenticateToken, authorizeRole(['admin']), getPendingFeesReport);

module.exports = router;
