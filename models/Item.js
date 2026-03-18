const mongoose = require("mongoose")

const AttachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: "", trim: true },
    format: { type: String, default: "image" }
  },
  { _id: false }
)

const ItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "", trim: true },
    url: { type: String, default: "", trim: true },
    type: {
      type: String,
      enum: ["idea", "note", "link", "snippet", "image"],
      default: "note"
    },
    source: { type: String, default: "manual", trim: true },
    tags: { type: [String], default: [] },
    summary: { type: String, default: "", trim: true },
    attachment: { type: AttachmentSchema, default: null },
    isPinned: { type: Boolean, default: false }
  },
  { timestamps: true }
)

ItemSchema.index({ title: "text", content: "text", summary: "text", tags: "text" })

module.exports = mongoose.models.Item || mongoose.model("Item", ItemSchema)
