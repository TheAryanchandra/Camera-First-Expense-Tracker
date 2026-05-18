const { v2: cloudinary } = require("cloudinary");
const { Readable } = require("stream");

const getCloudinaryConfig = () => {
  if (!process.env.CLOUDINARY_URL) {
    return null;
  }

  const parsedUrl = new URL(process.env.CLOUDINARY_URL);

  return {
    cloud_name: parsedUrl.hostname,
    api_key: decodeURIComponent(parsedUrl.username),
    api_secret: decodeURIComponent(parsedUrl.password),
    secure: true,
  };
};

const isPlaceholderValue = (value) =>
  !value ||
  value.includes("<") ||
  value.includes(">") ||
  value.includes("%3C") ||
  value.includes("%3E");

const validateCloudinaryConfig = () => {
  const config = getCloudinaryConfig();

  if (!config) {
    const error = new Error("CLOUDINARY_URL is not configured");
    error.statusCode = 500;
    throw error;
  }

  if (
    isPlaceholderValue(config.cloud_name) ||
    isPlaceholderValue(config.api_key) ||
    isPlaceholderValue(config.api_secret)
  ) {
    const error = new Error(
      "Cloudinary is not configured correctly. Use the real CLOUDINARY_URL from your Cloudinary dashboard."
    );
    error.statusCode = 500;
    throw error;
  }

  return config;
};

const uploadImage = async (file) => {
  if (!file || !file.buffer) {
    const error = new Error("Receipt image is required");
    error.statusCode = 400;
    throw error;
  }

  cloudinary.config(validateCloudinaryConfig());

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "expense-tracker/receipts",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result.secure_url);
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

const uploadProfileImage = async (file) => {
  if (!file || !file.buffer) {
    const error = new Error("Profile image is required");
    error.statusCode = 400;
    throw error;
  }

  cloudinary.config(validateCloudinaryConfig());

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "expense-tracker/profiles",
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result.secure_url);
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

module.exports = {
  uploadImage,
  uploadProfileImage,
};
