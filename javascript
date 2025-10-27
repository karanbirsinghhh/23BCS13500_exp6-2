// =====================================================
// 💳 Secure Banking API using JWT Authentication
// Technologies: Node.js, Express.js, jsonwebtoken
// =====================================================

const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const PORT = 3000;
const SECRET_KEY = "mybanksecretkey"; // Used to sign and verify JWT

// =====================================================
// 🧍 Hardcoded User (for demo)
// =====================================================
const user = {
  username: "bankuser",
  password: "secure123", // In real apps, use hashing (bcrypt)
};

// =====================================================
// 💰 In-memory Account Data
// =====================================================
let account = {
  balance: 5000, // starting balance
};

// =====================================================
// 🧩 Middleware: Verify JWT Token
// =====================================================
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader)
    return res.status(401).json({
      success: false,
      message: "Authorization header missing",
    });

  const token = authHeader.split(" ")[1]; // Extract Bearer token
  if (!token)
    return res.status(401).json({
      success: false,
      message: "Bearer token missing",
    });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err)
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token",
      });

    req.user = decoded; // attach decoded user info
    next();
  });
}

// =====================================================
// 🔐 Login Route: Generates JWT Token
// =====================================================
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === user.username && password === user.password) {
    // Generate token valid for 1 hour
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });

    res.json({
      success: true,
      message: "Login successful",
      token: token,
    });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });
  }
});

// =====================================================
// 💵 Protected Route: View Balance
// =====================================================
app.get("/balance", verifyToken, (req, res) => {
  res.json({
    success: true,
    message: `Hello ${req.user.username}, your current balance is ₹${account.balance}`,
  });
});

// =====================================================
// 💸 Protected Route: Deposit Money
// =====================================================
app.post("/deposit", verifyToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid deposit amount",
    });
  }

  account.balance += amount;

  res.json({
    success: true,
    message: `₹${amount} deposited successfully`,
    newBalance: account.balance,
  });
});

// =====================================================
// 🏧 Protected Route: Withdraw Money
// =====================================================
app.post("/withdraw", verifyToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid withdrawal amount",
    });
  }

  if (amount > account.balance) {
    return res.status(400).json({
      success: false,
      message: "Insufficient balance",
    });
  }

  account.balance -= amount;

  res.json({
    success: true,
    message: `₹${amount} withdrawn successfully`,
    newBalance: account.balance,
  });
});

// =====================================================
// 🌐 Default Route
// =====================================================
app.get("/", (req, res) => {
  res.send("🏦 Welcome to the Secure Banking API — Use /login to get started!");
});

// =====================================================
// 🚀 Start Server
// =====================================================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
