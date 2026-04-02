const Class = require('../models/Class');
const User = require('../models/User');
const Subject = require('../models/Subject'); // Required to natively populate subjects

// Get all classes
exports.getAllClasses = async (req, res, next) => {
  try {
    const classes = await Class.find()
      .populate('classTeacher', 'firstName lastName email')
      .populate({
        path: 'subjects',
        select: 'name code teacher',
        populate: {
          path: 'teacher',
          select: 'firstName lastName email'
        }
      })
      .populate('students', 'firstName lastName email enrollmentNumber');

    res.json({
      message: 'Classes fetched successfully',
      data: classes,
    });
  } catch (error) {
    next(error);
  }
};

// Get single class
exports.getClassById = async (req, res, next) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('classTeacher', 'firstName lastName email')
      .populate({
        path: 'subjects',
        select: 'name code teacher',
        populate: {
          path: 'teacher',
          select: 'firstName lastName email'
        }
      })
      .populate('students', 'firstName lastName email enrollmentNumber');

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json({
      message: 'Class fetched successfully',
      data: classData,
    });
  } catch (error) {
    next(error);
  }
};

// Create class (Admin only)
exports.createClass = async (req, res, next) => {
  try {
    const { name, section, classTeacher, subjects, capacity, academicYear } = req.body;

    // Validate teacher exists
    const teacher = await User.findById(classTeacher);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(400).json({ message: 'Invalid teacher ID' });
    }

    const newClass = new Class({
      name,
      section,
      classTeacher,
      subjects,
      capacity,
      academicYear,
    });

    await newClass.save();

    // If other sections of the same grade have subjects, inherit them automatically
    const existingGrade = await Class.findOne({ name: name, _id: { $ne: newClass._id } });
    if (existingGrade && existingGrade.subjects.length > 0) {
      await Class.findByIdAndUpdate(newClass._id, { subjects: existingGrade.subjects });
    }

    res.status(201).json({
      message: 'Class created successfully',
      data: newClass,
    });
  } catch (error) {
    next(error);
  }
};

// Update class
exports.updateClass = async (req, res, next) => {
  try {
    const { name, section, classTeacher, subjects, capacity, academicYear } = req.body;

    const classData = await Class.findByIdAndUpdate(
      req.params.id,
      {
        name,
        section,
        classTeacher,
        subjects,
        capacity,
        academicYear,
      },
      { new: true, runValidators: true }
    );

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json({
      message: 'Class updated successfully',
      data: classData,
    });
  } catch (error) {
    next(error);
  }
};

// Delete class
exports.deleteClass = async (req, res, next) => {
  try {
    const classData = await Class.findByIdAndDelete(req.params.id);

    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Enroll student in class
exports.enrollStudent = async (req, res, next) => {
  try {
    const { classId, studentId } = req.body;

    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if student already enrolled
    if (classData.students.includes(studentId)) {
      return res.status(400).json({ message: 'Student already enrolled' });
    }

    // Check capacity
    if (classData.students.length >= classData.capacity) {
      return res.status(400).json({ message: 'Class is full' });
    }

    classData.students.push(studentId);
    await classData.save();

    // Update student's class
    await User.findByIdAndUpdate(studentId, { class: classId });

    res.json({
      message: 'Student enrolled successfully',
      data: classData,
    });
  } catch (error) {
    next(error);
  }
};

// Remove student from class
exports.removeStudent = async (req, res, next) => {
  try {
    const { classId, studentId } = req.body;

    const classData = await Class.findByIdAndUpdate(
      classId,
      { $pull: { students: studentId } },
      { new: true }
    );

    // Clear student's class
    await User.findByIdAndUpdate(studentId, { class: null });

    res.json({
      message: 'Student removed successfully',
      data: classData,
    });
  } catch (error) {
    next(error);
  }
};
