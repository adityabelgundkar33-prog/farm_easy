const Notification = require("../models/Notification");

// Helper: create a notification for a user.
// Exported so other modules (bookings, schemes) can call it later
// for automatic notifications - e.g. notifyOwner(booking.equipment.owner, {...})
const createNotification = async ({ user, title, message, type, relatedId }) => {
  return Notification.create({ user, title, message, type, relatedId });
};

// @route   GET /api/notifications
// @desc    Get notifications for the logged-in user (?unread=true for unread only)
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const filter = { user: req.user.id };

    if (req.query.unread === "true") {
      filter.isRead = false;
    }

    const notifications = await Notification.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching notifications",
    });
  }
};

// @route   GET /api/notifications/unread-count
// @desc    Get count of unread notifications for the logged-in user
// @access  Private
const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      user: req.user.id,
      isRead: false,
    });

    res.status(200).json({
      status: "success",
      data: { unreadCount: count },
    });
  } catch (error) {
    console.error("Unread count error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching unread count",
    });
  }
};

// @route   PUT /api/notifications/:id/read
// @desc    Mark one notification as read (own notifications only)
// @access  Private
const markAsRead = async (req, res) => {
  try {
    // Find by id AND owner - a notification belonging to someone else
    // simply won't be found, so users can never touch others' notifications
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        status: "error",
        message: "Notification not found",
      });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      status: "success",
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        status: "error",
        message: "Invalid notification ID",
      });
    }
    console.error("Mark as read error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating notification",
    });
  }
};

// @route   PUT /api/notifications/read-all
// @desc    Mark all of the logged-in user's notifications as read
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user.id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      status: "success",
      message: "All notifications marked as read",
      data: { updatedCount: result.modifiedCount },
    });
  } catch (error) {
    console.error("Mark all read error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating notifications",
    });
  }
};

// @route   DELETE /api/notifications/:id
// @desc    Delete a notification (own notifications only)
// @access  Private
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        status: "error",
        message: "Notification not found",
      });
    }

    res.status(200).json({
      status: "success",
      message: "Notification deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        status: "error",
        message: "Invalid notification ID",
      });
    }
    console.error("Delete notification error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting notification",
    });
  }
};

module.exports = {
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
