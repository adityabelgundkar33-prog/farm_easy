const express = require("express");
const {
  createLabour,
  getAllLabour,
  getLabourById,
  updateLabour,
  deleteLabour,
} = require("../controllers/labourController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All labour routes require a valid JWT token
router.post("/", protect, createLabour);
router.get("/", protect, getAllLabour);
router.get("/:id", protect, getLabourById);
router.put("/:id", protect, updateLabour);
router.delete("/:id", protect, deleteLabour);

module.exports = router;
