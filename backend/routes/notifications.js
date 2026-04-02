const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  sendNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require('../controllers/notificationController');

// Send notification
router.post('/', authenticateToken, sendNotification);

// Get user notifications
router.get('/', authenticateToken, getUserNotifications);

// Mark notification as read
router.patch('/:id/read', authenticateToken, markAsRead);

// Mark all as read
router.patch('/mark-all/read', authenticateToken, markAllAsRead);

// Delete notification
router.delete('/:id', authenticateToken, deleteNotification);

module.exports = router;
