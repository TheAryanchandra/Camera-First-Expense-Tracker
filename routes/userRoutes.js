const express = require("express");

const userController = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// GET /api/user/profile — get the current logged-in user's profile
router.get("/profile", protect, userController.getProfile);

// POST /api/user/profile/image — upload a profile image (protected + file upload)
router.post(
  "/profile/image",
  protect,
  upload.single("profileImage"),
  userController.uploadProfileImageHandler
);

module.exports = router;
