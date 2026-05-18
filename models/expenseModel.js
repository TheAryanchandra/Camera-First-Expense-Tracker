const createExpenseModel = ({
  id,
  userId,
  amount,
  category,
  note,
  date,
  imageUrl,
}) => {
  const timestamp = new Date().toISOString();

  return {
    id,
    userId,
    amount: Number(amount),
    category: category.trim(),
    note: note ? note.trim() : "",
    date,
    imageUrl,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
  };
};

module.exports = {
  createExpenseModel,
};
