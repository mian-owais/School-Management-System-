const Exam = require('../models/Exam');
const Result = require('../models/Result');

// Create exam
exports.createExam = async (req, res, next) => {
  try {
    const { title, subject, classId, examDate, startTime, endTime, totalMarks, passingMarks, instructions } = req.body;

    const exam = new Exam({
      title,
      subject,
      class: classId,
      examDate,
      startTime,
      endTime,
      totalMarks: totalMarks || 100,
      passingMarks: passingMarks || 40,
      instructions,
      createdBy: req.user.userId,
    });

    await exam.save();
    await exam.populate('subject', 'name');

    res.status(201).json({
      message: 'Exam created successfully',
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

// Get all exams
exports.getAllExams = async (req, res, next) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};

    const exams = await Exam.find(query)
      .populate('subject', 'name code')
      .populate('class', 'name section')
      .populate('createdBy', 'firstName lastName');

    res.json({
      message: 'Exams fetched successfully',
      data: exams,
    });
  } catch (error) {
    next(error);
  }
};

// Get exam by ID
exports.getExamById = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('subject', 'name code')
      .populate('class', 'name section');

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    res.json({
      message: 'Exam fetched successfully',
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

// Add exam results
exports.addResult = async (req, res, next) => {
  try {
    const { examId, results } = req.body; // results: [{studentId, marksObtained}, ...]

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    const savedResults = [];

    for (const result of results) {
      const percentage = (result.marksObtained / exam.totalMarks) * 100;
      const status = result.marksObtained >= exam.passingMarks ? 'pass' : 'fail';

      const newResult = new Result({
        student: result.studentId,
        exam: examId,
        subject: exam.subject,
        marksObtained: result.marksObtained,
        totalMarks: exam.totalMarks,
        percentage: percentage.toFixed(2),
        status,
      });

      await newResult.save();
      savedResults.push(newResult);
    }

    res.status(201).json({
      message: 'Results added successfully',
      data: savedResults,
    });
  } catch (error) {
    next(error);
  }
};

// Get student results
exports.getStudentResults = async (req, res, next) => {
  try {
    const studentId = req.user.role === 'student' ? req.user.userId : req.query.studentId;

    const results = await Result.find({ student: studentId })
      .populate('exam', 'title examDate')
      .populate('subject', 'name code');

    res.json({
      message: 'Results fetched successfully',
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

// Get exam results
exports.getExamResults = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const results = await Result.find({ exam: examId })
      .populate('student', 'firstName lastName enrollmentNumber')
      .sort('-marksObtained');

    const summary = {
      totalStudents: results.length,
      passedStudents: results.filter(r => r.status === 'pass').length,
      failedStudents: results.filter(r => r.status === 'fail').length,
      averageMarks: (results.reduce((sum, r) => sum + r.marksObtained, 0) / results.length).toFixed(2),
      highestMarks: Math.max(...results.map(r => r.marksObtained)),
      lowestMarks: Math.min(...results.map(r => r.marksObtained)),
    };

    res.json({
      message: 'Exam results fetched successfully',
      data: results,
      summary,
    });
  } catch (error) {
    next(error);
  }
};
