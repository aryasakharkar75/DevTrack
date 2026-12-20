const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const issueRoutes = require("./routes/issueRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (_req, res) => {
  res.status(200).json({
    message: "Welcome to DevTrack API!",
    status: "Server is running",
  });
});

// Issue API routes
app.use("/api/issues", issueRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");
    app.listen(PORT, () => {
      console.log(`DevTrack server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
