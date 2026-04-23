const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  pdfFile: {
    type: String, // base64 or URL/path
    required: true
  },
  pdfFileName: {
    type: String
  },
  category: {
    type: String,
    enum: ["exam", "admission", "result", "holiday", "general", "scholarship", "other"],
    default: "general"
  },
  isImportant: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Notice", noticeSchema);
