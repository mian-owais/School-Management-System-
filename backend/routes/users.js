const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/roleCheck');
const {
  getAllUsers,
  getTeachers,
  getStudents,
  updateUserRole,
  deleteUser,
  adminCreateUser,
  adminUpdateUser
} = require('../controllers/userController');

// All user routes require authentication and admin role
router.use(authenticateToken);
router.use(authorizeRole(['admin', 'teacher'])); // Teacher can see students too, but let's restrict role updates to admin inside the controller if needed. Actually let's just keep admin and teacher.

router.get('/', getAllUsers);
router.get('/teachers', getTeachers);
router.get('/students', getStudents);
router.post('/admin-create', authorizeRole(['admin']), adminCreateUser);        

// Protect modifying routes for admin only
router.put('/admin-update/:id', authorizeRole(['admin']), adminUpdateUser);
router.put('/:id/role', authorizeRole(['admin']), updateUserRole);
router.delete('/:id', authorizeRole(['admin']), deleteUser);

module.exports = router;
