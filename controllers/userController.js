const { uploadProfileImage } = require("../services/cloudinaryService");
const userService = require("../services/userService");

const uploadProfileImageHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("Profile image file is required");
      error.statusCode = 400;
      throw error;
    }

    const profileImageUrl = await uploadProfileImage(req.file);
    const updatedUser = await userService.updateProfileImage(
      req.user.id,
      profileImageUrl
    );

    res.status(200).json({
      message: "Profile image uploaded successfully",
      user: updatedUser,
      profileImageUrl,
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user.id);

    const { password, ...publicUser } = user;
    res.status(200).json(publicUser);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadProfileImageHandler,
  getProfile,
};
