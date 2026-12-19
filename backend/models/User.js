const mongoose = require("mongoose");

// User Schema - defines the structure of a user document in MongoDB
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // MongoDB enforces uniqueness on this field
      lowercase: true, // "User@Email.com" is stored as "user@email.com"
      trim: true, // removes leading/trailing spaces
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      // NOTE: This will store a bcrypt HASH, not plain text.
      // Password hashing will be implemented in the authentication module.
      // select: false means the password is NOT returned by default queries
      // (use .select("+password") when you explicitly need it, e.g. during login).
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: {
        values: ["farmer", "equipment_owner", "labourer", "admin"],
        message: "{VALUE} is not a valid role",
      },
    },
    address: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String, // will store a URL/path to the uploaded image later
      default: "",
    },
  },
  {
    // timestamps: true automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Create and export the User model
// "User" is the model name; the collection in MongoDB will be "users"
module.exports = mongoose.model("User", userSchema);
