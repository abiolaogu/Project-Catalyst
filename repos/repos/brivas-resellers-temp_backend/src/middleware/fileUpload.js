const fs = require("fs");
const multer = require("multer");
const path = require("path");

const maxSize = 2 * 1024 * 1024; // 2MB
const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

function uploadFilter(req, file, cb) {
  if (!allowedTypes.includes(file.mimetype)) {
    cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
  } else {
    cb(null, true);
  }
}

const storage = multer.diskStorage({
  destination: "template/uploads/",
  filename: (req, file, cb) => {
    const fileExt = path.extname(file.originalname);
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
    cb(null, fileName);
  }
});

const upload = multer({ 
  storage, 
  limits: { fileSize: maxSize }, 
  fileFilter: uploadFilter 
});

const uploadMiddleware = (req, res, next) => {
  // Define the fields expected
  const uploadFields = upload.fields([
    { name: 'uploadedCAC', maxCount: 1 },
    { name: 'uploadedRegulatory', maxCount: 1 },
    { name: "uploadedDocument", maxCount: 5 } // 'documents' can contain up to 5 files
  ]);

  // Use multer upload instance
  uploadFields(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    // Retrieve uploaded files
    const uploadedCAC = req.files?.uploadedCAC || [];
    const uploadedRegulatory = req.files?.uploadedRegulatory || [];
    const uploadedDocument = req.files?.uploadedDocument || [];
    const allFiles = [...uploadedCAC, ...uploadedRegulatory, ...uploadedDocument];

    // Attach files to the request object with file extension
    req.body.docs = {
      uploadedCAC: uploadedCAC[0] ? { ...uploadedCAC[0], extension: path.extname(uploadedCAC[0].originalname) } : {},
      uploadedRegulatory: uploadedRegulatory[0] ? { ...uploadedRegulatory[0], extension: path.extname(uploadedRegulatory[0].originalname) } : {},
      uploadedDocument: uploadedDocument.map(file => ({
        ...file,
        extension: path.extname(file.originalname)
      }))
    };

    req.doc_uploaded = allFiles.length > 0;

    next();
  });
};

module.exports = uploadMiddleware;