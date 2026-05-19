const { getDb } = require("../config/firebase");
const { createExpenseModel } = require("../models/expenseModel");

const EXPENSES_COLLECTION = "expenses";

const validateExpenseInput = ({ amount, category, date }) => {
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

  return parsedAmount;
};

const createExpense = async ({
  userId,
  amount,
  category,
  note,
  date,
  imageUrl,
}) => {
  const db = getDb();
  const parsedAmount = validateExpenseInput({ amount, category, date });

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
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const updateExpense = async ({
  userId,
  expenseId,
  amount,
  category,
  note,
  date,
  imageUrl,
}) => {
  const db = getDb();
  const parsedAmount = validateExpenseInput({ amount, category, date });
  const expenseRef = db.collection(EXPENSES_COLLECTION).doc(expenseId);
  const expenseSnapshot = await expenseRef.get();

  if (!expenseSnapshot.exists) {
    const error = new Error("Expense not found");
    error.statusCode = 404;
    throw error;
  }

  const existingExpense = expenseSnapshot.data();

  if (existingExpense.userId !== userId) {
    const error = new Error("You are not allowed to update this expense");
    error.statusCode = 403;
    throw error;
  }

  if (existingExpense.deletedAt) {
    const error = new Error("Deleted expenses cannot be updated");
    error.statusCode = 400;
    throw error;
  }

  const updatedExpense = {
    ...existingExpense,
    amount: parsedAmount,
    category: category.trim(),
    note: note ? note.trim() : "",
    date,
    imageUrl: imageUrl || existingExpense.imageUrl,
    updatedAt: new Date().toISOString(),
  };

  await expenseRef.set(updatedExpense);

  return updatedExpense;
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
  updateExpense,
  deleteExpense,
};
