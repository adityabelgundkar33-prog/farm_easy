const express = require("express");
const { getProfile, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Both routes require a valid JWT token
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

module.exports = router;
