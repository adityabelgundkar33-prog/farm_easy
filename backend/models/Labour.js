const mongoose = require("mongoose");

// Labour Schema - profiles of labourers available for farm work
const labourSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    skills: {
      type: String, // e.g. "sowing, harvesting, irrigation"
      trim: true,
      default: "",
    },
    experienceYears: {
      type: Number,
      min: [0, "Experience cannot be negative"],
      default: 0,
    },
    dailyWage: {
      type: Number,
      required: [true, "Daily wage is required"],
      min: [0, "Daily wage cannot be negative"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String, // stores an image URL as a string (upload comes later)
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // the labourer user who owns this profile
      required: [true, "Owner is required"],
    },
    availability: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Labour", labourSchema);
