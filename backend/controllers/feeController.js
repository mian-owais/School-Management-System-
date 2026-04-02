const Fee = require('../models/Fee');
const User = require('../models/User');
const { sendEmail, emailTemplates } = require('../utils/email');

// Create fee record
exports.createFee = async (req, res, next) => {
  try {
    const { studentId, classId, amount, dueDate, month, academicYear } = req.body;

    const fee = new Fee({
      student: studentId,
      class: classId,
      amount,
      dueDate,
      month,
      academicYear,
    });

    await fee.save();

    // Send notification email
    const student = await User.findById(studentId);
    const htmlContent = emailTemplates.feeReminder(
      student.firstName,
      amount,
      new Date(dueDate).toLocaleDateString()
    );
    await sendEmail(student.email, 'Fee Payment Reminder', htmlContent);

    res.status(201).json({
      message: 'Fee record created successfully',
      data: fee,
    });
  } catch (error) {
    next(error);
  }
};

// Get student fees
exports.getStudentFees = async (req, res, next) => {
  try {
    const { studentId } = req.query;

    const fees = await Fee.find({ student: studentId })
      .populate('class', 'name section');

    const summary = {
      totalFees: fees.reduce((sum, f) => sum + f.amount, 0),
      totalPaid: fees.reduce((sum, f) => f.status === 'paid' ? sum + f.amount : sum, 0),
      totalPending: fees.reduce((sum, f) => f.status === 'pending' ? sum + f.amount : sum, 0),
      totalOverdue: fees.reduce((sum, f) => f.status === 'overdue' ? sum + f.amount : sum, 0),
    };

    res.json({
      message: 'Fees fetched successfully',
      data: fees,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// Record fee payment
exports.recordPayment = async (req, res, next) => {
  try {
    const { feeId, paymentMethod, transactionId, amount } = req.body;

    const fee = await Fee.findByIdAndUpdate(
      feeId,
      {
        status: 'paid',
        paidDate: new Date(),
        paymentMethod,
        transactionId,
      },
      { new: true }
    );

    if (!fee) {
      return res.status(404).json({ message: 'Fee record not found' });
    }

    res.json({
      message: 'Payment recorded successfully',
      data: fee,
    });
  } catch (error) {
    next(error);
  }
};

// Get fees by class
exports.getClassFees = async (req, res, next) => {
  try {
    const { classId } = req.query;

    const fees = await Fee.find({ class: classId })
      .populate('student', 'firstName lastName enrollmentNumber')
      .sort('student');

    res.json({
      message: 'Class fees fetched successfully',
      data: fees,
    });
  } catch (error) {
    next(error);
  }
};

// Get pending fees report
exports.getPendingFeesReport = async (req, res, next) => {
  try {
    const fees = await Fee.find({ status: { $in: ['pending', 'overdue'] } })
      .populate('student', 'firstName lastName email')
      .populate('class', 'name section')
      .sort('student');

    const summary = {
      totalRecords: fees.length,
      totalAmount: fees.reduce((sum, f) => sum + f.amount, 0),
      byStatus: {
        pending: fees.filter(f => f.status === 'pending').length,
        overdue: fees.filter(f => f.status === 'overdue').length,
      },
    };

    res.json({
      message: 'Pending fees report generated',
      data: fees,
      summary,
    });
  } catch (error) {
    next(error);
  }
};
