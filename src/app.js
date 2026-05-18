const express = require("express");
const cors = require("cors");

const authRoutes = require("../routes/authRoutes");
const expenseRoutes = require("../routes/expenseRoutes");
const userRoutes = require("../routes/userRoutes");
const { notFound, errorHandler } = require("../middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.status(200).json({ message: "Server is healthy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/user", userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
