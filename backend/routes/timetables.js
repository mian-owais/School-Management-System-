const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const timetableController = require('../controllers/timetableController');

// GET timetable by classId
router.get('/:classId', protect, timetableController.getTimetableByClass);

// POST upsert timetable (Admins/Teachers can manage timetables)
router.post('/', protect, restrictTo('admin', 'teacher'), timetableController.upsertTimetable);

module.exports = router;
