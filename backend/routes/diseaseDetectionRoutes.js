const express = require("express");
const {
  submitDetection,
  getMyReports,
  getReportById,
  deleteReport,
  requestExpertReview,
  addExpertReview,
} = require("../controllers/diseaseDetectionController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Farmer routes - own reports only (enforced in controller via farmer: req.user.id)
router.post("/", protect, submitDetection);
router.get("/", protect, getMyReports);
router.get("/:id", protect, getReportById);
router.delete("/:id", protect, deleteReport);
router.put("/:id/request-review", protect, requestExpertReview);

// Expert review route - admin (or authorized expert role) only
router.put("/:id/review", protect, authorize("admin"), addExpertReview);

module.exports = router;
