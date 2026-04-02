const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
    },
    code: {
      type: String,
      required: true,
      unique: true,
    },
    description: String,
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    classes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
      },
    ],
    totalMarks: {
      type: Number,
      default: 100,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subject', subjectSchema);
