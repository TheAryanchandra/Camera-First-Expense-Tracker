require("dotenv").config();
const { signupUser, loginUser } = require("./services/authService");

async function test() {
  try {
    const res1 = await signupUser({ email: `test1-${Date.now()}@example.com`, password: "password123" });
    console.log("User 1 Token:", res1.token);
    const res2 = await signupUser({ email: `test2-${Date.now()}@example.com`, password: "password123" });
    console.log("User 2 Token:", res2.token);
  } catch (err) {
    console.error(err);
  }
}
test();
