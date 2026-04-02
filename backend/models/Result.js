const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam',
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
    },
    totalMarks: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    grade: String,
    status: {
      type: String,
      enum: ['pass', 'fail'],
    },
    remarks: String,
  },
  { timestamps: true }
);

// Create compound index for faster queries
resultSchema.index({ student: 1, exam: 1 });

module.exports = mongoose.model('Result', resultSchema);
