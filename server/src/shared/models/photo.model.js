const mongoose = require("mongoose");

// Complaint photos, used when Cloudinary is not configured. Uploads are capped
// at 5MB, well under MongoDB's 16MB document limit.
const photoSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);
