const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Class = require('../models/Class');

// Mark attendance
exports.markAttendance = async (req, res, next) => {
  try {
    const { students, classId, subjectId, date, status } = req.body;

    const attendanceRecords = [];

    for (const studentId of students) {
      const attendance = new Attendance({
        student: studentId,
        class: classId,
        subject: subjectId,
        date: new Date(date),
        status,
      });

      await attendance.save();
      attendanceRecords.push(attendance);
    }

    res.status(201).json({
      message: 'Attendance marked successfully',
      data: attendanceRecords,
    });
  } catch (error) {
    next(error);
  }
};

// Get student attendance
exports.getStudentAttendance = async (req, res, next) => {
  try {
    const { studentId, classId } = req.query;
    const month = req.query.month || new Date().getMonth() + 1;
    const year = req.query.year || new Date().getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const attendance = await Attendance.find({
      student: studentId,
      class: classId,
      date: { $gte: startDate, $lte: endDate },
    })
      .populate('student', 'firstName lastName enrollmentNumber')
      .populate('subject', 'name');

    // Calculate totals
    const totalDays = attendance.length;
    const presentDays = attendance.filter(a => a.status === 'present').length;
    const absentDays = attendance.filter(a => a.status === 'absent').length;
    const leaveDays = attendance.filter(a => a.status === 'leave').length;
    const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

    res.json({
      message: 'Attendance fetched successfully',
      data: attendance,
      summary: {
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        percentage,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get class attendance
exports.getClassAttendance = async (req, res, next) => {
  try {
    const { classId, date } = req.query;

    const attendance = await Attendance.find({
      class: classId,
      date: new Date(date),
    })
      .populate('student', 'firstName lastName enrollmentNumber')
      .populate('subject', 'name');

    res.json({
      message: 'Class attendance fetched successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance report
exports.getAttendanceReport = async (req, res, next) => {
  try {
    const { classId, month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const attendance = await Attendance.find({
      class: classId,
      date: { $gte: startDate, $lte: endDate },
    })
      .populate('student', 'firstName lastName enrollmentNumber')
      .sort('student date');

    // Group by student
    const report = {};
    attendance.forEach(record => {
      const studentId = record.student._id;
      if (!report[studentId]) {
        report[studentId] = {
          student: record.student,
          records: [],
          summary: { total: 0, present: 0, absent: 0, leave: 0 },
        };
      }
      report[studentId].records.push(record);
      report[studentId].summary.total++;
      report[studentId].summary[record.status]++;
    });

    // Calculate percentages
    Object.keys(report).forEach(studentId => {
      const student = report[studentId];
      student.summary.percentage = (
        (student.summary.present / student.summary.total * 100).toFixed(2)
      );
    });

    res.json({
      message: 'Attendance report generated',
      data: Object.values(report),
    });
  } catch (error) {
    next(error);
  }
};

const TeacherAttendance = require('../models/TeacherAttendance');

exports.markTeacherAttendance = async (req, res, next) => {
  try {
    const { teacherId, date, status } = req.body;
    let attendance = await TeacherAttendance.findOne({ teacher: teacherId, date: new Date(date) });
    if (attendance) {
      attendance.status = status;
      await attendance.save();
    } else {
      attendance = new TeacherAttendance({ teacher: teacherId, date: new Date(date), status });
      await attendance.save();
    }
    res.status(200).json({ message: 'Teacher attendance marked', data: attendance });
  } catch (error) { next(error); }
};

exports.getTeachersAttendance = async (req, res, next) => {
  try {
    const attendance = await TeacherAttendance.find().populate('teacher', 'firstName lastName');
    res.json({ message: 'Teachers attendance fetched', data: attendance });
  } catch (error) { next(error); }
};
