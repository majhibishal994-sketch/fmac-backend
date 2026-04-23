const express = require("express");
const router = express.Router();
const Notice = require("../models/Notice");
const { protect, adminOnly } = require("../middleware/auth");

// GET /api/notices - public
router.get("/", async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    let query = { isActive: true };
    if (category && category !== "all") query.category = category;

    const total = await Notice.countDocuments(query);
    const notices = await Notice.find(query)
      .sort({ isImportant: -1, createdAt: -1 })
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate("createdBy", "name");

    res.json({ notices, total });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/notices/:id - public
router.get("/:id", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id).populate("createdBy", "name");
    if (!notice || !notice.isActive) {
      return res.status(404).json({ message: "Notice not found" });
    }
    res.json(notice);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/notices - admin only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, pdfFile, pdfFileName, category, isImportant } = req.body;

    if (!title || !pdfFile) {
      return res.status(400).json({ message: "Title and PDF file required" });
    }

    const notice = await Notice.create({
      title,
      description,
      pdfFile,
      pdfFileName: pdfFileName || "notice.pdf",
      category: category || "general",
      isImportant: isImportant || false,
      createdBy: req.user._id
    });

    res.status(201).json(notice);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/notices/:id - admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json(notice);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/notices/:id - admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Notice.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: "Notice removed" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
