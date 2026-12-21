const express = require("express");
const { getCurrentWeather, getForecast } = require("../controllers/weatherController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Weather routes require a valid JWT token
router.get("/current", protect, getCurrentWeather);
router.get("/forecast", protect, getForecast);

module.exports = router;
