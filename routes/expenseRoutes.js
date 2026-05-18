const express = require("express");

const expenseController = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("receiptImage"), expenseController.createExpense);
router.get("/", protect, expenseController.getExpenses);
router.put("/:id", protect, upload.single("receiptImage"), expenseController.updateExpense);
router.delete("/:id", protect, expenseController.deleteExpense);

module.exports = router;
