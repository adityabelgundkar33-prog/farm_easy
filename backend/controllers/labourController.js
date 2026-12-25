const Labour = require("../models/Labour");

// Helper: check if the logged-in user owns this labour profile
const isOwner = (labour, userId) =>
  labour.owner && labour.owner.toString() === userId;

// @route   POST /api/labour
// @desc    Register a labour profile (labourer role only)
// @access  Private
const createLabour = async (req, res) => {
  try {
    // Only users with the labourer role can register a labour profile
    if (req.user.role !== "labourer") {
      return res.status(403).json({
        status: "error",
        message: "Only labourers can register a labour profile",
      });
    }

    const { fullName, skills, experienceYears, dailyWage, location, phone, image } =
      req.body;

    if (!fullName || !dailyWage || !location) {
      return res.status(400).json({
        status: "error",
        message: "fullName, dailyWage and location are required",
      });
    }

    if (isNaN(Number(dailyWage)) || Number(dailyWage) < 0) {
      return res.status(400).json({
        status: "error",
        message: "dailyWage must be a valid non-negative number",
      });
    }

    // One labour profile per user
    const existing = await Labour.findOne({ owner: req.user.id });
    if (existing) {
      return res.status(409).json({
        status: "error",
        message: "You already have a labour profile",
      });
    }

    const labour = await Labour.create({
      fullName,
      skills,
      experienceYears: Number(experienceYears) || 0,
      dailyWage: Number(dailyWage),
      location,
      phone,
      image,
      owner: req.user.id,
    });

    res.status(201).json({
      status: "success",
      message: "Labour profile registered successfully",
      data: labour,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Create labour error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while registering labour profile",
    });
  }
};

// @route   GET /api/labour
// @desc    Get all available labourers (optional ?location= filter, ?mine=true for own profile)
// @access  Private
const getAllLabour = async (req, res) => {
  try {
    // ?mine=true lets a labourer fetch their own profile even when
    // availability is false (default listing only shows available workers).
    const mine = req.query.mine === "true";
    const filter = mine ? { owner: req.user.id } : { availability: true };

    // Location-based filtering: ?location=Pune (case-insensitive partial match)
    if (!mine && req.query.location) {
      filter.location = { $regex: req.query.location, $options: "i" };
    }

    const labourers = await Labour.find(filter)
      .populate("owner", "fullName phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: labourers.length,
      data: labourers,
    });
  } catch (error) {
    console.error("Get labour error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching labourers",
    });
  }
};

// @route   GET /api/labour/:id
// @desc    Get single labourer details
// @access  Private
const getLabourById = async (req, res) => {
  try {
    const labour = await Labour.findById(req.params.id).populate(
      "owner",
      "fullName phone"
    );

    if (!labour) {
      return res.status(404).json({
        status: "error",
        message: "Labour profile not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: labour,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        status: "error",
        message: "Invalid labour ID",
      });
    }
    console.error("Get labour by id error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching labour profile",
    });
  }
};

// @route   PUT /api/labour/:id
// @desc    Update labour profile (only the owner)
// @access  Private
const updateLabour = async (req, res) => {
  try {
    const labour = await Labour.findById(req.params.id);

    if (!labour) {
      return res.status(404).json({
        status: "error",
        message: "Labour profile not found",
      });
    }

    if (!isOwner(labour, req.user.id)) {
      return res.status(403).json({
        status: "error",
        message: "You can only update your own labour profile",
      });
    }

    // Whitelist of editable fields - owner cannot be changed
    const ALLOWED = [
      "fullName",
      "skills",
      "experienceYears",
      "dailyWage",
      "location",
      "phone",
      "image",
      "availability",
    ];

    for (const field of ALLOWED) {
      if (req.body[field] !== undefined) {
        labour[field] = req.body[field];
      }
    }

    if (
      labour.dailyWage !== undefined &&
      (isNaN(Number(labour.dailyWage)) || Number(labour.dailyWage) < 0)
    ) {
      return res.status(400).json({
        status: "error",
        message: "dailyWage must be a valid non-negative number",
      });
    }

    const updated = await labour.save();

    res.status(200).json({
      status: "success",
      message: "Labour profile updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid labour ID" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Update labour error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating labour profile",
    });
  }
};

// @route   DELETE /api/labour/:id
// @desc    Delete labour profile (only the owner)
// @access  Private
const deleteLabour = async (req, res) => {
  try {
    const labour = await Labour.findById(req.params.id);

    if (!labour) {
      return res.status(404).json({
        status: "error",
        message: "Labour profile not found",
      });
    }

    if (!isOwner(labour, req.user.id)) {
      return res.status(403).json({
        status: "error",
        message: "You can only delete your own labour profile",
      });
    }

    await Labour.deleteOne({ _id: labour._id });

    res.status(200).json({
      status: "success",
      message: "Labour profile deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid labour ID" });
    }
    console.error("Delete labour error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting labour profile",
    });
  }
};

module.exports = {
  createLabour,
  getAllLabour,
  getLabourById,
  updateLabour,
  deleteLabour,
};
