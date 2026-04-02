const express = require('express');
const router = express.Router();
const ClassRecord = require('../models/ClassRecord');
const User = require('../models/User');
const Class = require('../models/Class');

// Get class management sheet
router.get('/:classId', async (req, res) => {
    try {
        const { classId } = req.params;
        const targetClass = await Class.findById(classId).populate('classTeacher', 'firstName lastName');
        if (!targetClass) return res.status(404).json({ message: 'Class not found' });

        // Get all students for this class
        const students = await User.find({ role: 'student', class: classId }).sort({ firstName: 1 });
        
        const records = await Promise.all(students.map(async (student) => {
            let record = await ClassRecord.findOne({ class: classId, student: student._id });
            if (!record) {
                record = await ClassRecord.create({ class: classId, student: student._id });
            }
            return {
                id: record._id,
                studentId: student._id,
                enrollmentNumber: student.enrollmentNumber || 'N/A',
                name: `${student.firstName} ${student.lastName}`,
                quiz1: record.quiz1,
                quiz2: record.quiz2,
                quiz3: record.quiz3,
                quiz4: record.quiz4,
                attendancePresent: record.attendancePresent,
                attendanceAbsent: record.attendanceAbsent,
                todayAttendance: record.todayAttendance,
                feeSubmitted: record.feeSubmitted
            };
        }));
        
        res.json({ classInfo: targetClass, records });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
});

// Update a single record
router.put('/record/:recordId', async (req, res) => {
    try {
        const record = await ClassRecord.findByIdAndUpdate(req.params.recordId, req.body, { new: true });
        res.json({ message: 'Updated successfully', record });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
});

module.exports = router;
