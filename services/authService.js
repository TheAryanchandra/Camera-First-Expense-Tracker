const bcrypt = require("bcryptjs");

const { getDb } = require("../config/firebase");
const { createUserModel, toPublicUser } = require("../models/userModel");
const generateToken = require("../utils/generateToken");

const USERS_COLLECTION = "users";

const hashPassword = async (password) => bcrypt.hash(password, 10);

const comparePassword = async (password, hashedPassword) =>
  bcrypt.compare(password, hashedPassword);

const getUserByEmail = async (email) => {
  const db = getDb();
  const snapshot = await db
    .collection(USERS_COLLECTION)
    .where("email", "==", email.toLowerCase().trim())
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
};

const createAuthResponse = (user) => ({
  token: generateToken({ id: user.id, email: user.email }),
  user: toPublicUser(user),
});

const signupUser = async ({ email, password }) => {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await getUserByEmail(normalizedEmail);

  if (existingUser) {
    const error = new Error("User already exists");
    error.statusCode = 409;
    throw error;
  }

  const userRef = db.collection(USERS_COLLECTION).doc();
  const hashedPassword = await hashPassword(password);
  const user = createUserModel({
    id: userRef.id,
    email: normalizedEmail,
    password: hashedPassword,
  });

  await userRef.set(user);

  return createAuthResponse(user);
};

const loginUser = async ({ email, password }) => {
  const user = await getUserByEmail(email);

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return createAuthResponse(user);
};

module.exports = {
  hashPassword,
  comparePassword,
  signupUser,
  loginUser,
  getUserByEmail,
};
