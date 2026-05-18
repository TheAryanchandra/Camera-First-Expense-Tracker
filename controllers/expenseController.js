const expenseService = require("../services/expenseService");
const { uploadImage } = require("../services/cloudinaryService");

const createExpense = async (req, res, next) => {
  try {
    const { amount, category, note, date } = req.body;
    const imageUrl = await uploadImage(req.file);

    const expense = await expenseService.createExpense({
      userId: req.user.id,
      amount,
      category,
      note,
      date,
      imageUrl,
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

const getExpenses = async (req, res, next) => {
  try {
    const expenses = await expenseService.getExpenses(req.user.id);
    res.status(200).json(expenses);
  } catch (error) {
    next(error);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const { amount, category, note, date } = req.body;
    const imageUrl = req.file ? await uploadImage(req.file) : undefined;

    const expense = await expenseService.updateExpense({
      userId: req.user.id,
      expenseId: req.params.id,
      amount,
      category,
      note,
      date,
      imageUrl,
    });

    res.status(200).json(expense);
  } catch (error) {
    next(error);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const result = await expenseService.deleteExpense(
      req.user.id,
      req.params.id
    );

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
