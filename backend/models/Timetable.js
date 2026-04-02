const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    schedule: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          required: true,
        },
        periods: [
          {
            periodNo: Number,
            subject: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Subject',
            },
            teacher: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'User',
            },
            startTime: String,
            endTime: String,
            room: String,
          },
        ],
      },
    ],
    academicYear: String,
    effectiveFrom: Date,
    effectiveUntil: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);
