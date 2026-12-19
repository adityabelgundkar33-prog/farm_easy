const express = require("express");
const {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
} = require("../controllers/equipmentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All equipment routes require a valid JWT token
router.post("/", protect, createEquipment);
router.get("/", protect, getAllEquipment);
router.get("/:id", protect, getEquipmentById);
router.put("/:id", protect, updateEquipment);
router.delete("/:id", protect, deleteEquipment);

module.exports = router;
