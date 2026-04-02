const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Fee amount is required'],
    },
    dueDate: {
      type: Date,
      required: true,
    },
    paidDate: Date,
    status: {
      type: String,
      enum: ['paid', 'pending', 'overdue'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'cheque', 'cash', 'transfer'],
    },
    transactionId: String,
    fineAmount: {
      type: Number,
      default: 0,
    },
    month: String, // e.g., "January 2024"
    academicYear: String,
    notes: String,
  },
  { timestamps: true }
);

// Create index for faster queries
feeSchema.index({ student: 1, status: 1 });

module.exports = mongoose.model('Fee', feeSchema);
