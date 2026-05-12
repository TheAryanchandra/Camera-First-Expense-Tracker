require("dotenv").config();

const app = require("./src/app");
const { getMissingFirebaseEnvVars } = require("./config/firebase");

const PORT = process.env.PORT || 3000;

const startupWarnings = [];

if (!process.env.JWT_SECRET) {
  startupWarnings.push("JWT_SECRET is missing");
}

const missingFirebaseEnvVars = getMissingFirebaseEnvVars();

if (missingFirebaseEnvVars.length > 0) {
  startupWarnings.push(
    `Firebase env missing: ${missingFirebaseEnvVars.join(", ")}`
  );
}

if (!process.env.CLOUDINARY_URL) {
  startupWarnings.push("CLOUDINARY_URL is missing");
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);

  if (startupWarnings.length > 0) {
    console.warn("Startup warnings:");
    startupWarnings.forEach((warning) => console.warn(`- ${warning}`));
  }
});
