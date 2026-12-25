const Equipment = require("../models/Equipment");

// Helper: check if the logged-in user owns this equipment document
const isOwner = (equipment, userId) =>
  equipment.owner && equipment.owner.toString() === userId;

// @route   POST /api/equipment
// @desc    Add new equipment (equipment_owner role only)
// @access  Private
const createEquipment = async (req, res) => {
  try {
    // Only users with the equipment_owner role can add equipment
    if (req.user.role !== "equipment_owner") {
      return res.status(403).json({
        status: "error",
        message: "Only equipment owners can add equipment",
      });
    }

    const { equipmentName, description, category, pricePerDay, location, image } =
      req.body;

    // Required field validation
    if (!equipmentName || !pricePerDay || !location) {
      return res.status(400).json({
        status: "error",
        message: "equipmentName, pricePerDay and location are required",
      });
    }

    if (isNaN(Number(pricePerDay)) || Number(pricePerDay) < 0) {
      return res.status(400).json({
        status: "error",
        message: "pricePerDay must be a valid non-negative number",
      });
    }

    const equipment = await Equipment.create({
      equipmentName,
      description,
      category,
      pricePerDay: Number(pricePerDay),
      location,
      image,
      owner: req.user.id, // owner is always the logged-in user
    });

    res.status(201).json({
      status: "success",
      message: "Equipment added successfully",
      data: equipment,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Create equipment error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while adding equipment",
    });
  }
};

// @route   GET /api/equipment
// @desc    Get all available equipment (?mine=true returns the caller's own items, all statuses)
// @access  Private
const getAllEquipment = async (req, res) => {
  try {
    // ?mine=true lets an owner see their own equipment including unavailable
    // items. Default behaviour is unchanged: only available items are listed.
    const mine = req.query.mine === "true";
    const filter = mine ? { owner: req.user.id } : { availability: true };

    const equipment = await Equipment.find(filter)
      .populate("owner", "fullName phone") // show owner name/phone, not sensitive fields
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      status: "success",
      count: equipment.length,
      data: equipment,
    });
  } catch (error) {
    console.error("Get equipment error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching equipment",
    });
  }
};

// @route   GET /api/equipment/:id
// @desc    Get single equipment details
// @access  Private
const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id).populate(
      "owner",
      "fullName phone"
    );

    if (!equipment) {
      return res.status(404).json({
        status: "error",
        message: "Equipment not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: equipment,
    });
  } catch (error) {
    // Invalid MongoDB ObjectId format throws a CastError
    if (error.name === "CastError") {
      return res.status(400).json({
        status: "error",
        message: "Invalid equipment ID",
      });
    }
    console.error("Get equipment by id error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching equipment",
    });
  }
};

// @route   PUT /api/equipment/:id
// @desc    Update equipment (only the owner)
// @access  Private
const updateEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        status: "error",
        message: "Equipment not found",
      });
    }

    // Only the owner may update their equipment
    if (!isOwner(equipment, req.user.id)) {
      return res.status(403).json({
        status: "error",
        message: "You can only update your own equipment",
      });
    }

    // Only allow updating these fields (owner cannot be changed)
    const ALLOWED = [
      "equipmentName",
      "description",
      "category",
      "pricePerDay",
      "location",
      "image",
      "availability",
    ];

    for (const field of ALLOWED) {
      if (req.body[field] !== undefined) {
        equipment[field] = req.body[field];
      }
    }

    if (
      equipment.pricePerDay !== undefined &&
      (isNaN(Number(equipment.pricePerDay)) || Number(equipment.pricePerDay) < 0)
    ) {
      return res.status(400).json({
        status: "error",
        message: "pricePerDay must be a valid non-negative number",
      });
    }

    const updated = await equipment.save();

    res.status(200).json({
      status: "success",
      message: "Equipment updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid equipment ID" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Update equipment error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating equipment",
    });
  }
};

// @route   DELETE /api/equipment/:id
// @desc    Delete equipment (only the owner)
// @access  Private
const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        status: "error",
        message: "Equipment not found",
      });
    }

    if (!isOwner(equipment, req.user.id)) {
      return res.status(403).json({
        status: "error",
        message: "You can only delete your own equipment",
      });
    }

    await Equipment.deleteOne({ _id: equipment._id });

    res.status(200).json({
      status: "success",
      message: "Equipment deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid equipment ID" });
    }
    console.error("Delete equipment error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting equipment",
    });
  }
};

module.exports = {
  createEquipment,
  getAllEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
};
