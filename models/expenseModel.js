const createExpenseModel = ({
  id,
  userId,
  amount,
  category,
  note,
  date,
  imageUrl,
}) => ({
  id,
  userId,
  amount: Number(amount),
  category: category.trim(),
  note: note ? note.trim() : "",
  date,
  imageUrl,
  createdAt: new Date().toISOString(),
  deletedAt: null,
});

module.exports = {
  createExpenseModel,
};
