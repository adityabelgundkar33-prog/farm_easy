const mongoose = require("mongoose");

// PlantDiseaseDetection Schema - stores plant disease detection reports
const plantDiseaseDetectionSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // the user who submitted the detection request
      required: [true, "Farmer is required"],
    },
    cropName: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
    },
    plantPart: {
      type: String,
      enum: {
        values: ["leaf", "stem", "fruit", "root"],
        message: "{VALUE} is not a valid plant part",
      },
      default: "",
    },
    image: {
      type: String,
      required: [true, "Image is required"], // URL or data-URL reference - binary is NOT stored here
    },
    farmerDescription: {
      type: String,
      trim: true,
      default: "",
    },
    predictedDisease: {
      type: String,
      default: "",
    },
    confidenceScore: {
      type: Number,
      default: null,
    },
    symptoms: {
      type: [String],
      default: [],
    },
    treatmentSuggestions: {
      type: [String],
      default: [],
    },
    preventionTips: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: ["Pending", "Completed", "Failed", "NeedsExpertReview"],
        message: "{VALUE} is not a valid status",
      },
      default: "Pending",
    },
    expertNotes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PlantDiseaseDetection", plantDiseaseDetectionSchema);
