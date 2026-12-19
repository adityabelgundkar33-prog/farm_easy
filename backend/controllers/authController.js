const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Simple email format check (the model also validates this)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Generates a JWT containing the user's id and role
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, role, address } = req.body;

    // 1. Check required fields
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        status: "error",
        message: "fullName, email, password and role are required",
      });
    }

    // 2. Validate email format
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        status: "error",
        message: "Please provide a valid email address",
      });
    }

    // 3. Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        status: "error",
        message: "Email is already registered",
      });
    }

    // 4. Hash the password - plain text is NEVER saved
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Create the user (timestamps are added automatically by the model)
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      role,
      address,
    });

    // 6. Return user info WITHOUT the password
    // (password has select:false in the model, so it is already hidden)
    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    // Mongoose validation errors (e.g. invalid role enum)
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        status: "error",
        message: messages.join(", "),
      });
    }
    console.error("Register error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong during registration",
    });
  }
};

// @route   POST /api/auth/login
// @desc    Login a user and return a JWT token
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check required fields
    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email and password are required",
      });
    }

    // 2. Find the user - "+password" is needed because select:false hides it
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    // 3. Same generic error for "no user" and "wrong password" (security best practice)
    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    // 4. Compare the plain-text password with the stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password",
      });
    }

    // 5. Generate JWT and return user info WITHOUT the password
    const token = generateToken(user);

    res.status(200).json({
      status: "success",
      message: "Login successful",
      token,
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong during login",
    });
  }
};

module.exports = { register, login };
