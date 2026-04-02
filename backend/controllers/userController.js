const User = require('../models/User');
const Class = require('../models/Class');

// Get all users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

// Get single user
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

// Get students
exports.getStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .populate('class');
    res.json({ students });
  } catch (error) {
    next(error);
  }
};

// Get teachers
exports.getTeachers = async (req, res, next) => {
  try {
    const teachersRaw = await User.find({ role: 'teacher' }).select('-password').lean();
    
    // Find all classes mapped to teachers
    const classes = await Class.find({ classTeacher: { $in: teachersRaw.map(t => t._id) } });

    const teachers = teachersRaw.map(teacher => {
      return {
        ...teacher,
        assignedClasses: classes.filter(c => c.classTeacher && c.classTeacher.toString() === teacher._id.toString()),
        assignedSubjects: teacher.teachingSubjects || [] // Display tags
      };
    });

    res.json({ teachers });
  } catch (error) {
    next(error);
  }
};

// Create user
exports.createUser = async (req, res, next) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
};

// Update user
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

// Update user role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.role = role;
    await user.save();
    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    next(error);
  }
};

// Delete user
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.role === 'teacher') {
      await Class.updateMany({ classTeacher: user._id }, { $set: { classTeacher: null } });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.adminCreateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone, role, enrollmentNumber, classId, assignedClasses, assignedSubjects } = req.body;

    const User = require('../models/User');

    // Check if email exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });  
    }

    const newUser = new User({
      firstName,
      lastName,
      email,
      password,
      role: role || 'student',
      phone,
      enrollmentNumber,
      class: classId,
      teachingSubjects: assignedSubjects || []
    });

    await newUser.save();

    if (role === 'teacher' && assignedClasses && assignedClasses.length > 0) {
      await Class.updateMany(
        { _id: { $in: assignedClasses } },
        { $set: { classTeacher: newUser._id } }
      );
    }

    res.status(201).json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A user with that email already exists' });
    }
    next(error);
  }
};

exports.adminUpdateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone, enrollmentNumber, classId, assignedClasses, assignedSubjects } = req.body;
    const User = require('../models/User');

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (enrollmentNumber) user.enrollmentNumber = enrollmentNumber;
    if (classId) user.class = classId;
    if (assignedSubjects) user.teachingSubjects = assignedSubjects;
    
    if (password && password.trim() !== '') {
      user.password = password;
    }

    await user.save();

    if (user.role === 'teacher') {
       // Detach them from current classes
       await Class.updateMany({ classTeacher: user._id }, { $set: { classTeacher: null } });
       
       // Re-attach to new selections
       if (assignedClasses && assignedClasses.length > 0) {
         await Class.updateMany(
            { _id: { $in: assignedClasses } },
            { $set: { classTeacher: user._id } }
         );
       }
    }

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error(error);
    next(error);
  }
};
