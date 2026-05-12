const { v2: cloudinary } = require("cloudinary");
const { Readable } = require("stream");

if (process.env.CLOUDINARY_URL) {
  const parsedUrl = new URL(process.env.CLOUDINARY_URL);

  cloudinary.config({
    cloud_name: parsedUrl.hostname,
    api_key: parsedUrl.username,
    api_secret: parsedUrl.password,
    secure: true,
  });
}

const uploadImage = async (file) => {
  if (!process.env.CLOUDINARY_URL) {
    const error = new Error("CLOUDINARY_URL is not configured");
    error.statusCode = 500;
    throw error;
  }

  if (!file || !file.buffer) {
    const error = new Error("Receipt image is required");
    error.statusCode = 400;
    throw error;
  }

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

module.exports = {
  uploadImage,
};
