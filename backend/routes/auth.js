const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const { profileUpload } = require('../utils/fileUpload');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  uploadProfileImage,
} = require('../controllers/authController');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.post('/change-password', authenticateToken, changePassword);
router.post('/upload-profile-image', authenticateToken, profileUpload.single('profileImage'), uploadProfileImage);

module.exports = router;
