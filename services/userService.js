const { getDb } = require("../config/firebase");
const { toPublicUser } = require("../models/userModel");

const USERS_COLLECTION = "users";

const getUserById = async (userId) => {
  const db = getDb();
  const doc = await db.collection(USERS_COLLECTION).doc(userId).get();

  if (!doc.exists) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return { id: doc.id, ...doc.data() };
};

const updateProfileImage = async (userId, profileImageUrl) => {
  const db = getDb();
  const userRef = db.collection(USERS_COLLECTION).doc(userId);

  const doc = await userRef.get();
  if (!doc.exists) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  await userRef.update({
    profileImageUrl,
    updatedAt: new Date().toISOString(),
  });

  const updatedDoc = await userRef.get();
  return toPublicUser(updatedDoc.data());
};

module.exports = {
  getUserById,
  updateProfileImage,
};
