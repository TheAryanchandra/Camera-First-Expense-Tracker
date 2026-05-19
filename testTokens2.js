require("dotenv").config();
const { signupUser, loginUser } = require("./services/authService");

async function test() {
  try {
    const email = `test3-${Date.now()}@example.com`;
    const password = "password123";
    const res1 = await signupUser({ email, password });
    console.log("Signup Token:", res1.token);
    
    // Wait for 2 seconds to let iat change
    await new Promise(r => setTimeout(r, 2000));
    
    const res2 = await loginUser({ email, password });
    console.log("Login Token:", res2.token);
  } catch (err) {
    console.error(err);
  }
}
test();
