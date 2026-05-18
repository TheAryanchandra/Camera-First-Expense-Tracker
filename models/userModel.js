const createUserModel = ({ id, email, password }) => ({
  id,
  email: email.toLowerCase().trim(),
  password,
  createdAt: new Date().toISOString(),
});

const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  profileImageUrl: user.profileImageUrl || null,
  createdAt: user.createdAt,
});

module.exports = {
  createUserModel,
  toPublicUser,
};
