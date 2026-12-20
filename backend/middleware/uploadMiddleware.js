const multer = require('multer');
const path = require('path');
const cloudinary = require('cloudinary').v2;

// Keep uploads in memory so hosted environments do not depend on writable temp folders.
const storage = multer.memoryStorage();

// File type validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif|jfif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only images (JPEG/JPG/PNG/WEBP/GIF/jfif) are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Configure Cloudinary directly using environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

/**
 * Helper to upload file to Cloudinary and delete the local temp file.
 * @param {Object} file - Multer file object.
 * @returns {Promise<string>} The permanent secure URL of the uploaded image.
 */
const uploadSingleFile = async (file) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error('Cloudinary is not configured on the server');
  }

  if (!file || !file.buffer) {
    throw new Error('No image data was received');
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'easysell',
          resource_type: 'image',
          timeout: 60000
        },
        (error, uploadResult) => {
          if (error) return reject(error);
          resolve(uploadResult);
        }
      );

      stream.end(file.buffer);
    });

    return result.secure_url;
  } catch (err) {
    console.error('Cloudinary upload failed:', err.message);
    throw new Error(`Cloudinary upload failed: ${err.message}`);
  }
};

module.exports = {
  upload,
  uploadSingleFile
};