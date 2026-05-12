const admin = require("firebase-admin");

const getFirebaseConfig = () => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  return {
    projectId,
    clientEmail,
    privateKey,
  };
};

const getMissingFirebaseEnvVars = () => {
  const { projectId, clientEmail, privateKey } = getFirebaseConfig();
  const missing = [];

  if (!projectId) {
    missing.push("FIREBASE_PROJECT_ID");
  }

  if (!clientEmail) {
    missing.push("FIREBASE_CLIENT_EMAIL");
  }

  if (!privateKey) {
    missing.push("FIREBASE_PRIVATE_KEY");
  }

  return missing;
};

const initializeFirebase = () => {
  if (admin.apps.length) {
    return admin.app();
  }

  const missingEnvVars = getMissingFirebaseEnvVars();

  if (missingEnvVars.length > 0) {
    const error = new Error(
      `Firebase is not configured. Missing env vars: ${missingEnvVars.join(", ")}`
    );
    error.code = "FIREBASE_CONFIG_MISSING";
    throw error;
  }

  const { projectId, clientEmail, privateKey } = getFirebaseConfig();

  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
};

let dbInstance;

const getDb = () => {
  if (!dbInstance) {
    initializeFirebase();
    dbInstance = admin.firestore();
  }

  return dbInstance;
};

module.exports = {
  admin,
  getDb,
  getMissingFirebaseEnvVars,
};
