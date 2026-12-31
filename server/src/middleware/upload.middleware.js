const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("cloudinary").v2;

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
const cloudinaryConfigured = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET);

const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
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

// Development fallback: without Cloudinary credentials, keep photos in
// server/uploads, which server.js already serves at /uploads.
const createLocalStorage = () => {
  console.warn("Cloudinary is not configured. Complaint photos will be stored in server/uploads.");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  return multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
  });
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
  storage: cloudinaryConfigured ? createCloudinaryStorage() : createLocalStorage(),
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
