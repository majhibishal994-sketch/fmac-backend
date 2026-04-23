const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  shortDesc: {
    type: String,
    maxlength: 200
  },
  date: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  time: {
    type: String
  },
  venue: {
    type: String
  },
  category: {
    type: String,
    enum: ["cultural", "technical", "sports", "academic", "social", "workshop", "other"],
    default: "other"
  },
  tags: [String],
  banner: {
    type: String // base64 or URL
  },
  inchargeName: {
    type: String,
    required: true
  },
  inchargeEmail: {
    type: String,
    required: true
  },
  volunteeringOpen: {
    type: Boolean,
    default: true
  },
  volunteeringEmail: {
    type: String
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

eventSchema.index({ title: "text", description: "text", tags: "text", category: "text" });

module.exports = mongoose.model("Event", eventSchema);
