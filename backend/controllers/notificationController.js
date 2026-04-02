const Notification = require('../models/Notification');
const { sendEmail, emailTemplates } = require('../utils/email');

// Send notification
exports.sendNotification = async (req, res, next) => {
  try {
    const { recipientId, title, message, type, category, relatedDataId } = req.body;

    const notification = new Notification({
      recipient: recipientId,
      sender: req.user.userId,
      title,
      message,
      type,
      category,
      relatedData: relatedDataId,
    });

    await notification.save();

    // If email type, send email
    if (type === 'email') {
      const recipient = await Notification.findById(notification._id).populate('recipient');
      await sendEmail(recipient.recipient.email, title, `<p>${message}</p>`);
    }

    res.status(201).json({
      message: 'Notification sent successfully',
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// Get user notifications
exports.getUserNotifications = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const limit = req.query.limit || 10;

    const notifications = await Notification.find({ recipient: userId })
      .populate('sender', 'firstName lastName')
      .sort('-sentAt')
      .limit(limit);

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    res.json({
      message: 'Notifications fetched successfully',
      data: notifications,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      {
        isRead: true,
        readAt: new Date(),
      },
      { new: true }
    );

    res.json({
      message: 'Notification marked as read',
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

// Mark all as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const { userId } = req.query;

    await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    next(error);
  }
};
