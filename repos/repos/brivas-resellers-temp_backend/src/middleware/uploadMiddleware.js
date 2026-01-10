const multer = require("multer");
const path = require("path");
const fs = require("fs");

const maxSize = 2 * 1024 * 1024; // 2MB
const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

function uploadFilter(req, file, cb) {
  if (!allowedTypes.includes(file.mimetype)) {
    cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
  } else {
    cb(null, true);
  }
}

// Ensure upload directory exists
const uploadDir = "template/uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage to retain file extension
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const fileExt = path.extname(file.originalname); // Get file extension
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
    cb(null, fileName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: maxSize },
  fileFilter: uploadFilter
});

module.exports = upload;
