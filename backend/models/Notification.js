const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['email', 'sms', 'in-app'],
      required: true,
    },
    category: {
      type: String,
      enum: ['exam', 'attendance', 'fee', 'leave', 'event', 'material', 'result', 'general'],
    },
    relatedData: {
      type: mongoose.Schema.Types.ObjectId,
      ref: function() {
        return this.category.charAt(0).toUpperCase() + this.category.slice(1);
      },
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    sentAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['sent', 'failed', 'pending'],
      default: 'sent',
    },
  },
  { timestamps: true }
);

// Index for faster queries
notificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
