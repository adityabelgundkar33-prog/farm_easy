const PlantDiseaseDetection = require("../models/PlantDiseaseDetection");
const { predictDisease } = require("../services/diseaseAIService");

// Max image payload size: ~5 MB worth of base64 characters
const MAX_IMAGE_LENGTH = 7 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Validates the image reference.
// Accepts either:
//   - an http(s) URL string, or
//   - a base64 data URL like "data:image/jpeg;base64,..."
// Rejects executables and oversized payloads. Binary is never stored in MongoDB.
const validateImage = (image) => {
  if (!image || typeof image !== "string") {
    return "Image is required";
  }

  // Remote URL
  if (/^https?:\/\//i.test(image)) {
    return null;
  }

  // Base64 data URL - must be an allowed image type and within size limit
  const match = image.match(/^data:([^;]+);base64,/i);
  if (match) {
    const mimeType = match[1].toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      return `Unsupported image type "${mimeType}". Allowed: ${ALLOWED_IMAGE_TYPES.join(", ")}`;
    }
    if (image.length > MAX_IMAGE_LENGTH) {
      return "Image is too large (max ~5 MB)";
    }
    return null;
  }

  return "Image must be a valid URL or base64 image data (jpeg/png/webp/gif)";
};

// @route   POST /api/disease-detection
// @desc    Submit a plant image for disease detection
// @access  Private (logged-in user)
const submitDetection = async (req, res) => {
  try {
    const { cropName, plantPart, image, farmerDescription } = req.body;

    if (!cropName || !cropName.trim()) {
      return res.status(400).json({ status: "error", message: "cropName is required" });
    }

    const imageError = validateImage(image);
    if (imageError) {
      return res.status(400).json({ status: "error", message: imageError });
    }

    // Run the real AI detection backend (if configured)
    let aiResult;
    try {
      aiResult = await predictDisease({
        image,
        cropName: cropName.trim(),
        plantPart: plantPart || "",
        farmerDescription: farmerDescription || "",
      });
    } catch (aiError) {
      console.error("Disease AI error:", aiError.message);
      aiResult = { configured: true, failed: true };
    }

    // Build the report - never invent predictions
    const reportData = {
      farmer: req.user.id,
      cropName: cropName.trim(),
      plantPart: plantPart || "",
      image,
      farmerDescription: farmerDescription || "",
    };

    if (aiResult.configured && !aiResult.failed) {
      // AI returned a real prediction
      reportData.predictedDisease = aiResult.predictedDisease;
      reportData.confidenceScore = aiResult.confidenceScore;
      reportData.symptoms = aiResult.symptoms;
      reportData.treatmentSuggestions = aiResult.treatmentSuggestions;
      reportData.preventionTips = aiResult.preventionTips;
      reportData.status = "Completed";
    } else {
      // AI not configured or failed - save report honestly as Failed
      reportData.status = "Failed";
      reportData.expertNotes = aiResult.failed
        ? "Automated detection failed - awaiting expert review"
        : "AI detection service not configured - awaiting expert review";
    }

    const report = await PlantDiseaseDetection.create(reportData);

    res.status(201).json({
      status: "success",
      message:
        report.status === "Completed"
          ? "Detection completed"
          : "Report saved - automated detection unavailable, expert review recommended",
      data: report,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Submit detection error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while processing detection",
    });
  }
};

// @route   GET /api/disease-detection
// @desc    Get all detection reports for the logged-in user (?status= filter)
// @access  Private
const getMyReports = async (req, res) => {
  try {
    const filter = { farmer: req.user.id };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const reports = await PlantDiseaseDetection.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    console.error("Get reports error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching reports",
    });
  }
};

// @route   GET /api/disease-detection/:id
// @desc    Get a single report (own reports only)
// @access  Private
const getReportById = async (req, res) => {
  try {
    const report = await PlantDiseaseDetection.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!report) {
      return res.status(404).json({ status: "error", message: "Report not found" });
    }

    res.status(200).json({ status: "success", data: report });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid report ID" });
    }
    console.error("Get report error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching report",
    });
  }
};

// @route   DELETE /api/disease-detection/:id
// @desc    Delete a report (own reports only)
// @access  Private
const deleteReport = async (req, res) => {
  try {
    const report = await PlantDiseaseDetection.findOneAndDelete({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!report) {
      return res.status(404).json({ status: "error", message: "Report not found" });
    }

    res.status(200).json({ status: "success", message: "Report deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid report ID" });
    }
    console.error("Delete report error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting report",
    });
  }
};

// @route   PUT /api/disease-detection/:id/request-review
// @desc    Farmer requests expert review of their report
// @access  Private
const requestExpertReview = async (req, res) => {
  try {
    const report = await PlantDiseaseDetection.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!report) {
      return res.status(404).json({ status: "error", message: "Report not found" });
    }

    if (report.status === "NeedsExpertReview") {
      return res.status(400).json({
        status: "error",
        message: "Expert review has already been requested for this report",
      });
    }

    report.status = "NeedsExpertReview";
    await report.save();

    res.status(200).json({
      status: "success",
      message: "Expert review requested",
      data: report,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid report ID" });
    }
    console.error("Request review error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while requesting review",
    });
  }
};

// @route   PUT /api/disease-detection/:id/review
// @desc    Admin/expert adds review notes and marks the report reviewed
// @access  Private - admin only
const addExpertReview = async (req, res) => {
  try {
    const { expertNotes } = req.body;

    if (!expertNotes || !expertNotes.trim()) {
      return res.status(400).json({ status: "error", message: "expertNotes is required" });
    }

    const report = await PlantDiseaseDetection.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ status: "error", message: "Report not found" });
    }

    if (report.status !== "NeedsExpertReview") {
      return res.status(400).json({
        status: "error",
        message: "This report is not awaiting expert review",
      });
    }

    report.expertNotes = expertNotes.trim();
    report.status = "Completed"; // reviewed reports are marked Completed
    await report.save();

    res.status(200).json({
      status: "success",
      message: "Expert review saved",
      data: report,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid report ID" });
    }
    console.error("Expert review error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while saving review",
    });
  }
};

module.exports = {
  submitDetection,
  getMyReports,
  getReportById,
  deleteReport,
  requestExpertReview,
  addExpertReview,
};
