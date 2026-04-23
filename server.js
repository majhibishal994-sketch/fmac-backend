const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/notices", require("./routes/notices"));
app.use("/api/admin", require("./routes/admin"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "FMAC Server running 🎉", time: new Date() });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    initializeDefaultAdmin();
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// Create default admin if not exists
async function initializeDefaultAdmin() {
  const User = require("./models/User");
  const bcrypt = require("bcryptjs");
  
  const existing = await User.findOne({ email: "umakantamajhi195@gmail.com" });
  if (!existing) {
    const hash = await bcrypt.hash("Bishal@123", 10);
    await User.create({
      name: "Bishal Majhi",
      email: "umakantamajhi195@gmail.com",
      password: hash,
      role: "admin",
      isVerified: true,
      isApproved: true
    });
    console.log("✅ Default admin created: Bishal Majhi");
  }
}

module.exports = app;
