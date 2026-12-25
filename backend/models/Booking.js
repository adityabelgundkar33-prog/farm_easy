const mongoose = require("mongoose");

// Booking Schema - a farmer/user booking equipment or a labourer
const bookingSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // the user who created the booking
      required: [true, "Booker (farmer) is required"],
    },
    bookingType: {
      type: String,
      required: [true, "Booking type is required"],
      enum: {
        values: ["equipment", "labour"],
        message: "{VALUE} is not a valid booking type",
      },
    },
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment", // set when bookingType is "equipment"
      default: null,
    },
    labour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Labour", // set when bookingType is "labour"
      default: null,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: ["Pending", "Accepted", "Rejected", "Completed", "Cancelled"],
        message: "{VALUE} is not a valid booking status",
      },
      default: "Pending",
    },
    cancellationReason: {
      type: String,
      default: null,
      maxlength: [500, "Cancellation reason cannot exceed 500 characters"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
