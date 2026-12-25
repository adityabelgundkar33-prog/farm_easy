const GovernmentScheme = require("../models/GovernmentScheme");
const User = require("../models/User");
const Notification = require("../models/Notification");

// Fields an admin can set when creating/updating a scheme
const SCHEME_FIELDS = [
  "schemeName",
  "description",
  "category",
  "eligibility",
  "benefits",
  "requiredDocuments",
  "applicationProcess",
  "officialWebsite",
  "state",
  "isActive",
];

// Basic validation for create/update payloads
const validateScheme = (body, isUpdate = false) => {
  if (!isUpdate && (!body.schemeName || !body.schemeName.trim())) {
    return "schemeName is required";
  }
  if (body.officialWebsite && body.officialWebsite.trim() !== "") {
    try {
      new URL(body.officialWebsite);
    } catch {
      return "officialWebsite must be a valid URL";
    }
  }
  if (body.requiredDocuments !== undefined && !Array.isArray(body.requiredDocuments)) {
    return "requiredDocuments must be an array of strings";
  }
  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    return "isActive must be true or false";
  }
  return null;
};

// @route   GET /api/schemes
// @desc    Get active schemes with optional ?search=, ?category=, ?state= filters
// @access  Private (any logged-in user)
const getSchemes = async (req, res) => {
  try {
    const filter = {};

    // By default only active schemes are returned. Admins can pass
    // ?all=true to also see inactive schemes for management purposes.
    const includeInactive = req.user.role === "admin" && req.query.all === "true";
    if (!includeInactive) {
      filter.isActive = true;
    }

    // Search by scheme name (case-insensitive partial match)
    if (req.query.search) {
      filter.schemeName = { $regex: req.query.search, $options: "i" };
    }

    // Category filter
    if (req.query.category) {
      filter.category = { $regex: `^${req.query.category}$`, $options: "i" };
    }

    // State filter (case-insensitive partial match)
    if (req.query.state) {
      filter.state = { $regex: req.query.state, $options: "i" };
    }

    const schemes = await GovernmentScheme.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: schemes.length,
      data: schemes,
    });
  } catch (error) {
    console.error("Get schemes error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching schemes",
    });
  }
};

// @route   GET /api/schemes/:id
// @desc    Get a single scheme by ID
// @access  Private
const getSchemeById = async (req, res) => {
  try {
    const scheme = await GovernmentScheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({ status: "error", message: "Scheme not found" });
    }

    res.status(200).json({ status: "success", data: scheme });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid scheme ID" });
    }
    console.error("Get scheme error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching scheme",
    });
  }
};

// @route   POST /api/schemes
// @desc    Create a new scheme (admin only)
// @access  Private - admin
const createScheme = async (req, res) => {
  try {
    const validationError = validateScheme(req.body);
    if (validationError) {
      return res.status(400).json({ status: "error", message: validationError });
    }

    const schemeData = {};
    for (const field of SCHEME_FIELDS) {
      if (req.body[field] !== undefined) schemeData[field] = req.body[field];
    }

    const scheme = await GovernmentScheme.create(schemeData);

    // Notify all registered farmers about the new scheme.
    // Wrapped in try/catch so a notification failure never breaks scheme creation.
    try {
      const farmers = await User.find({ role: "farmer" }).select("_id");
      if (farmers.length > 0) {
        await Notification.insertMany(
          farmers.map((farmer) => ({
            user: farmer._id,
            title: "New Government Scheme",
            message: `A new government scheme "${scheme.schemeName}" is now available`,
            type: "scheme",
            relatedId: scheme._id,
          }))
        );
      }
    } catch (notifyError) {
      console.error("Scheme notification failed:", notifyError.message);
    }

    res.status(201).json({
      status: "success",
      message: "Scheme created successfully",
      data: scheme,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Create scheme error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while creating scheme",
    });
  }
};

// @route   PUT /api/schemes/:id
// @desc    Update a scheme (admin only)
// @access  Private - admin
const updateScheme = async (req, res) => {
  try {
    const scheme = await GovernmentScheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({ status: "error", message: "Scheme not found" });
    }

    const validationError = validateScheme(req.body, true);
    if (validationError) {
      return res.status(400).json({ status: "error", message: validationError });
    }

    for (const field of SCHEME_FIELDS) {
      if (req.body[field] !== undefined) scheme[field] = req.body[field];
    }

    const updated = await scheme.save();

    res.status(200).json({
      status: "success",
      message: "Scheme updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid scheme ID" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Update scheme error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating scheme",
    });
  }
};

// @route   DELETE /api/schemes/:id
// @desc    Delete a scheme (admin only)
// @access  Private - admin
const deleteScheme = async (req, res) => {
  try {
    const scheme = await GovernmentScheme.findByIdAndDelete(req.params.id);

    if (!scheme) {
      return res.status(404).json({ status: "error", message: "Scheme not found" });
    }

    res.status(200).json({
      status: "success",
      message: "Scheme deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid scheme ID" });
    }
    console.error("Delete scheme error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting scheme",
    });
  }
};

module.exports = {
  getSchemes,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
};
