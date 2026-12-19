const mongoose = require("mongoose");

// Database name used for the FarmEasy project
const DB_NAME = "the_farmeasy";

// Connects to MongoDB using the MONGODB_URI from .env
// Throws an error if the connection fails so the server does not start.
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // Never hardcode credentials - the URI must come from .env
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in the .env file.");
  }

  try {
    const conn = await mongoose.connect(uri, {
      dbName: DB_NAME, // used when the URI does not already specify a database name
    });

    console.log(`MongoDB connected successfully to database: ${conn.connection.name}`);
    console.log(`Host: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error; // re-throw so server.js can stop startup
  }
};

module.exports = connectDB;
