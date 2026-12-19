const mongoose = require("mongoose");

// Equipment Schema - machinery/tools that equipment owners can list for rent
const equipmentSchema = new mongoose.Schema(
  {
    equipmentName: {
      type: String,
      required: [true, "Equipment name is required"],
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
    pricePerDay: {
      type: Number,
      required: [true, "Price per day is required"],
      min: [0, "Price cannot be negative"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    image: {
      type: String, // stores an image URL as a string (upload comes later)
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // references the User model
      required: [true, "Owner is required"],
    },
    availability: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

module.exports = mongoose.model("Equipment", equipmentSchema);
