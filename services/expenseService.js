const { getDb } = require("../config/firebase");
const { createExpenseModel } = require("../models/expenseModel");

const EXPENSES_COLLECTION = "expenses";

const createExpense = async ({
  userId,
  amount,
  category,
  note,
  date,
  imageUrl,
}) => {
  const db = getDb();
  const parsedAmount = Number(amount);

  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    const error = new Error("Amount must be a valid number");
    error.statusCode = 400;
    throw error;
  }

  if (!category || !category.trim()) {
    const error = new Error("Category is required");
    error.statusCode = 400;
    throw error;
  }

  if (!date) {
    const error = new Error("Date is required");
    error.statusCode = 400;
    throw error;
  }

  const expenseRef = db.collection(EXPENSES_COLLECTION).doc();
  const expense = createExpenseModel({
    id: expenseRef.id,
    userId,
    amount: parsedAmount,
    category,
    note,
    date,
    imageUrl,
  });

  await expenseRef.set(expense);

  return expense;
};

const getExpenses = async (userId) => {
  const db = getDb();
  const snapshot = await db
    .collection(EXPENSES_COLLECTION)
    .where("userId", "==", userId)
    .where("deletedAt", "==", null)
    .get();

  return snapshot.docs
    .map((doc) => doc.data())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const deleteExpense = async (userId, expenseId) => {
  const db = getDb();
  const expenseRef = db.collection(EXPENSES_COLLECTION).doc(expenseId);
  const expenseSnapshot = await expenseRef.get();

  if (!expenseSnapshot.exists) {
    const error = new Error("Expense not found");
    error.statusCode = 404;
    throw error;
  }

  const expense = expenseSnapshot.data();

  if (expense.userId !== userId) {
    const error = new Error("You are not allowed to delete this expense");
    error.statusCode = 403;
    throw error;
  }

  if (expense.deletedAt) {
    return {
      message: "Expense already deleted",
      id: expenseId,
    };
  }

  await expenseRef.update({
    deletedAt: new Date().toISOString(),
  });

  return {
    message: "Expense deleted successfully",
    id: expenseId,
  };
};

module.exports = {
  createExpense,
  getExpenses,
  deleteExpense,
};
