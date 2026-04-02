const mongoose = require('mongoose');

const courseMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Material title is required'],
    },
    description: String,
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject'

    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',

    },
    fileUrl: {
      type: String,

    },
    fileType: {
      type: String,
      enum: ['pdf', 'doc', 'ppt', 'jpg', 'video', 'other'],
    },
    fileSize: Number, // in KB
    topic: String,
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CourseMaterial', courseMaterialSchema);
