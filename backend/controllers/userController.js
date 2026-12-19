const User = require("../models/User");

// Fields a user is allowed to update on their own profile.
// email and role are intentionally NOT included - they cannot be changed here.
const ALLOWED_UPDATES = ["fullName", "phone", "address", "profileImage"];

// @route   GET /api/users/profile
// @desc    Get the currently logged-in user's profile
// @access  Private (JWT required)
const getProfile = async (req, res) => {
  try {
    // req.user is set by the protect middleware after verifying the JWT
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    // password is hidden automatically (select:false in the model)
    res.status(200).json({
      status: "success",
      data: user,
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching profile",
    });
  }
};

// @route   PUT /api/users/profile
// @desc    Update the logged-in user's profile
// @access  Private (JWT required)
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    // Only copy whitelisted fields from the request body.
    // email, role, password etc. sent by the client are simply ignored.
    for (const field of ALLOWED_UPDATES) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    // Basic validation: fullName cannot be empty if provided
    if (user.fullName !== undefined && user.fullName.trim() === "") {
      return res.status(400).json({
        status: "error",
        message: "Full name cannot be empty",
      });
    }

    const updatedUser = await user.save();

    res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating profile",
    });
  }
};

module.exports = { getProfile, updateProfile };
