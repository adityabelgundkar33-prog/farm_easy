const mongoose = require("mongoose");

// GovernmentScheme Schema - information about government schemes for farmers
const governmentSchemeSchema = new mongoose.Schema(
  {
    schemeName: {
      type: String,
      required: [true, "Scheme name is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      trim: true,
      default: "",
    },
    eligibility: {
      type: String,
      trim: true,
      default: "",
    },
    benefits: {
      type: String,
      trim: true,
      default: "",
    },
    requiredDocuments: {
      type: [String], // e.g. ["Aadhaar Card", "Land Records"]
      default: [],
    },
    applicationProcess: {
      type: String,
      trim: true,
      default: "",
    },
    officialWebsite: {
      type: String,
      trim: true,
      default: "",
    },
    state: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("GovernmentScheme", governmentSchemeSchema);
