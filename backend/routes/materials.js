const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const { upload } = require('../utils/fileUpload');
const {
  uploadMaterial,
  getMaterialsBySubject,
  getMaterialsByClass,
  getMaterialById,
  deleteMaterial,
  togglePublish,
} = require('../controllers/materialController');

// Upload material (Teacher & Admin)
router.post(
  '/upload',
  authenticateToken,
  authorizeRole(['teacher', 'admin', 'student']),
  upload.single('file'),
  uploadMaterial
);

// Get materials by subject
router.get('/subject', authenticateToken, getMaterialsBySubject);

// Get materials by class
router.get('/class/:classId', authenticateToken, getMaterialsByClass);

// Get material by ID
router.get('/:id', authenticateToken, getMaterialById);

// Delete material
router.delete('/:id', authenticateToken, authorizeRole(['teacher', 'admin']), deleteMaterial);

// Toggle publish status
router.patch('/:id/publish', authenticateToken, authorizeRole(['teacher', 'admin']), togglePublish);

module.exports = router;
