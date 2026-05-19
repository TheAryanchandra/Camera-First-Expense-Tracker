require("dotenv").config();
const { signupUser } = require("./services/authService");
const { createExpense, getExpenses } = require("./services/expenseService");

async function test() {
  try {
    const user1 = await signupUser({ email: `test-${Date.now()}@test.com`, password: "password" });
    const user2 = await signupUser({ email: `test-${Date.now() + 1}@test.com`, password: "password" });
    
    await createExpense({
      userId: user1.user.id,
      amount: 100,
      category: "Food",
      note: "",
      date: new Date().toISOString(),
      imageUrl: null
    });
    
    await createExpense({
      userId: user2.user.id,
      amount: 200,
      category: "Transport",
      note: "",
      date: new Date().toISOString(),
      imageUrl: null
    });
    
    const expenses1 = await getExpenses(user1.user.id);
    const expenses2 = await getExpenses(user2.user.id);
    
    console.log("User 1 expenses count:", expenses1.length);
    console.log("User 2 expenses count:", expenses2.length);
  } catch (err) {
    console.error(err);
  }
}
test();
