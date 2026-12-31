const crypto = require("crypto");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("cloudinary").v2;
const Photo = require("../shared/models/photo.model");

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
// Real values contain no spaces and the API key is a number, so leftover
// placeholder text counts as not configured
const cloudinaryConfigured =
  /^[\w-]+$/.test(CLOUDINARY_CLOUD_NAME || "") &&
  /^\d+$/.test(CLOUDINARY_API_KEY || "") &&
  /^[\w-]+$/.test(CLOUDINARY_API_SECRET || "");

const EXTENSIONS = { "image/jpeg": ".jpg", "image/jpg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const createCloudinaryStorage = () => {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: "smart-citizen/complaints",
      allowed_formats: ["jpg", "png", "jpeg", "webp"],
    },
  });
};

// Without Cloudinary credentials, keep photos in MongoDB. Hosts such as Render
// wipe the local disk on every restart, so files saved there would be lost.
const createDatabaseStorage = () => {
  console.warn("Cloudinary is not configured. Complaint photos will be stored in MongoDB.");

  return {
    _handleFile: (req, file, cb) => {
      const chunks = [];
      file.stream.on("data", (chunk) => chunks.push(chunk));
      file.stream.on("error", cb);
      file.stream.on("end", async () => {
        if (file.stream.truncated) return cb(null, {}); // over the size limit: multer rejects it
        try {
          const filename = `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`;
          const data = Buffer.concat(chunks);
          await Photo.create({ filename, contentType: file.mimetype, data });
          cb(null, { filename, size: data.length });
        } catch (error) {
          cb(error);
        }
      });
    },
    _removeFile: (req, file, cb) => {
      if (!file.filename) return cb(null);
      Photo.deleteOne({ filename: file.filename }).then(() => cb(null), cb);
    },
  };
};

// GET /uploads/:filename
const servePhoto = async (req, res) => {
  try {
    const photo = await Photo.findOne({ filename: String(req.params.filename) });
    if (!photo) return res.status(404).json({ success: false, message: "Photo not found" });
    res.set({
      "Content-Type": photo.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    return res.send(photo.data);
  } catch (error) {
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpg, png, webp) are allowed"), false);
  }
};

const upload = multer({
  storage: cloudinaryConfigured ? createCloudinaryStorage() : createDatabaseStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// The value to save as the complaint's photoUrl
const getPhotoUrl = (file) => {
  if (!file) return null;
  return cloudinaryConfigured ? file.path : `/uploads/${file.filename}`;
};

module.exports = upload;
module.exports.getPhotoUrl = getPhotoUrl;
module.exports.servePhoto = servePhoto;
