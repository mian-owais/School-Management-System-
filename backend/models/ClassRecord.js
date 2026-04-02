const mongoose = require('mongoose');

const classRecordSchema = new mongoose.Schema({
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz1: { type: Number, default: 0 },
  quiz2: { type: Number, default: 0 },
  quiz3: { type: Number, default: 0 },
  quiz4: { type: Number, default: 0 },
  attendancePresent: { type: Number, default: 0 },
  attendanceAbsent: { type: Number, default: 0 },
  todayAttendance: { type: String, enum: ['present', 'absent', 'not_marked'], default: 'not_marked' },
  feeSubmitted: { type: Boolean, default: false }
}, { timestamps: true });

classRecordSchema.index({ class: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('ClassRecord', classRecordSchema);
