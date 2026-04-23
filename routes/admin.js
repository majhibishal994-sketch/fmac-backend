const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

// GET /api/admin/pending - get pending admin requests
router.get("/pending", protect, adminOnly, async (req, res) => {
  try {
    const pendingUsers = await User.find({
      role: "pending_admin",
      isApproved: false
    }).select("-password");
    res.json(pendingUsers);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/admin/admins - get all approved admins
router.get("/admins", protect, adminOnly, async (req, res) => {
  try {
    const admins = await User.find({
      role: "admin",
      isApproved: true
    }).select("-password");
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/admin/approve/:userId - approve pending admin
router.post("/approve/:userId", protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role !== "pending_admin") {
      return res.status(400).json({ message: "User is not a pending admin" });
    }

    user.role = "admin";
    user.isApproved = true;
    user.approvedBy = req.user._id;
    await user.save();

    res.json({ message: `${user.name} approved as admin!`, user });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/admin/reject/:userId - reject pending admin
router.post("/reject/:userId", protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(req.params.userId);
    res.json({ message: `${user.name}'s request rejected and removed.` });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/admin/remove/:userId - remove an admin
router.delete("/remove/:userId", protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    
    // Can't remove the default admin
    if (user.email === "umakantamajhi195@gmail.com") {
      return res.status(403).json({ message: "Cannot remove the default admin" });
    }

    await User.findByIdAndDelete(req.params.userId);
    res.json({ message: `${user.name} removed as admin.` });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
