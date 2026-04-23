const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/auth");
const nodemailer = require("nodemailer");

// GET /api/events - public, with search & filter
router.get("/", async (req, res) => {
  try {
    const { search, startDate, endDate, category, page = 1, limit = 12 } = req.query;
    
    let query = { isActive: true };

    // Text search
    if (search && search.trim()) {
      const keywords = search.trim();
      query.$or = [
        { title: { $regex: keywords, $options: "i" } },
        { description: { $regex: keywords, $options: "i" } },
        { tags: { $in: [new RegExp(keywords, "i")] } },
        { category: { $regex: keywords, $options: "i" } },
        { venue: { $regex: keywords, $options: "i" } }
      ];
    }

    // Date filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Category filter
    if (category && category !== "all") {
      query.category = category;
    }

    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort({ date: 1 })
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate("createdBy", "name");

    res.json({
      events,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page)
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/events/:id - public
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("createdBy", "name");
    if (!event || !event.isActive) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/events - admin only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      title, description, shortDesc, date, endDate, time, venue,
      category, tags, banner, inchargeName, inchargeEmail,
      volunteeringOpen, volunteeringEmail
    } = req.body;

    if (!title || !description || !date || !inchargeName || !inchargeEmail) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const event = await Event.create({
      title, description, shortDesc, date, endDate, time, venue,
      category: category || "other",
      tags: tags || [],
      banner,
      inchargeName, inchargeEmail,
      volunteeringOpen: volunteeringOpen !== false,
      volunteeringEmail: volunteeringEmail || inchargeEmail,
      createdBy: req.user._id
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/events/:id - admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/events/:id - admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Event.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: "Event removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/events/:id/volunteer - send volunteer email
router.post("/:id/volunteer", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event || !event.isActive) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (!event.volunteeringOpen) {
      return res.status(400).json({ message: "Volunteering is closed for this event" });
    }

    const targetEmail = event.volunteeringEmail || event.inchargeEmail;
    
    // Return mailto link for client to open
    res.json({
      email: targetEmail,
      subject: `Volunteering Application - ${event.title}`,
      body: `Hi ${event.inchargeName},\n\nI would like to volunteer for "${event.title}" scheduled on ${new Date(event.date).toDateString()}.\n\nMy Details:\nName: \nStudent ID: \nDepartment: \nYear: \nPhone: \n\nThank you!`
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
