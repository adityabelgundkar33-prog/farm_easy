const express = require("express");
const { register, login } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Example protected route (for testing the middleware later):
// router.get("/me", protect, (req, res) => {
//   res.json({ status: "success", user: req.user });
// });

module.exports = router;
