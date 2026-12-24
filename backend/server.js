require("dotenv").config(); // Load environment variables from .env

const express = require("express");
const connectDB = require("./config/db");
const healthRoutes = require("./routes/health");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");
const labourRoutes = require("./routes/labourRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const schemeRoutes = require("./routes/schemeRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const informationRoutes = require("./routes/informationRoutes");
const diseaseDetectionRoutes = require("./routes/diseaseDetectionRoutes");

const app = express();

// Middleware: parse incoming JSON request bodies
app.use(express.json());

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/labour", labourRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/information", informationRoutes);
app.use("/api/disease-detection", diseaseDetectionRoutes);

// Global error handler - catches errors passed to next(error)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    status: "error",
    message: "Something went wrong on the server.",
  });
});

const PORT = process.env.PORT || 5000;

// Start the server only after MongoDB connects successfully
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`FarmEasy backend is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1); // exit with error code so the failure is visible
  }
};

startServer();
