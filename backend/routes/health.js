const express = require("express");

// A router lets us group related routes under one file.
// It will be mounted under /api/health in server.js.
const router = express.Router();

// GET /api/health -> returns a simple JSON response
router.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "FarmEasy backend is running",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
