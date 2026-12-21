const express = require("express");
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Specific routes BEFORE /:id routes (good practice, avoids confusion)
router.get("/unread-count", protect, getUnreadCount);
router.put("/read-all", protect, markAllAsRead);

// Notification routes - all require a valid JWT token
router.get("/", protect, getNotifications);
router.put("/:id/read", protect, markAsRead);
router.delete("/:id", protect, deleteNotification);

module.exports = router;
