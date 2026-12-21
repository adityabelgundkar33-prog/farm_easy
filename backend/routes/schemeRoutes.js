const express = require("express");
const {
  getSchemes,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
} = require("../controllers/schemeController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Public viewing routes - any logged-in user (farmers included)
router.get("/", protect, getSchemes);
router.get("/:id", protect, getSchemeById);

// Admin-only management routes
router.post("/", protect, authorize("admin"), createScheme);
router.put("/:id", protect, authorize("admin"), updateScheme);
router.delete("/:id", protect, authorize("admin"), deleteScheme);

module.exports = router;
