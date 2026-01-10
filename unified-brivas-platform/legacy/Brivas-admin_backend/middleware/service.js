// Custom file upload middleware
const fs = require("fs");
const multer = require("multer");

const maxSize = 2 * 1024 * 1024; // 2MB
const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

function uploadFilter(req, file, cb) {
  if (!allowedTypes.includes(file.mimetype)) {
    cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
  } else {
    cb(null, true)
  }
}
const upload = multer({ dest: "tmp/docs/", limits: { fileSize: maxSize }, fileFilter: uploadFilter });

const docuploadMiddleware = (req, res, next) => {
  // Define the fields expected
  const uploadFields = upload.fields([
    { name: 'cac', maxCount: 1 },  // 'files' can contain up to 10 files
    { name: 'license', maxCount: 1 },
    { name: "others", maxCount: 5 } // 'documents' can contain up to 5 files
  ]);
  // Use multer upload instance
  uploadFields(req, res, (err) => {
    if (err) {
      // fs.rmSync("tmp/docs/")
      return res.status(400).json({ error: err.message });
    }

    // Retrieve uploaded files
    const cac = req.files?.cac || [];
    const license = req.files?.license || [];
    const others = req.files?.others || [];

    const allFiles = [...cac, ...license, ...others];

    // Attach files to the request object

    req.body.docs = {
      cac: cac[0] || {},
      license: license[0] || {},
      others: others[0] || [],
    };

    // console.log('allFiles :::', allFiles);

    req.doc_uploaded = allFiles.length > 0;

    // Proceed to the next middleware or route handler
    next();
  });
};

module.exports = {
  docuploadMiddleware
}
