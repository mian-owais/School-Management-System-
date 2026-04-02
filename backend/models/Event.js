const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
    },
    description: String,
    eventDate: {
      type: Date,
      required: true,
    },
    startTime: String,
    endTime: String,
    location: String,
    organizedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    eventType: {
      type: String,
      enum: ['holiday', 'exam', 'activity', 'ceremony', 'meeting', 'other'],
      required: true,
    },
    applicableTo: {
      classes: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Class',
        },
      ],
    },
    image: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
