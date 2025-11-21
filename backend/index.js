require("dotenv").config(); // Load .env first

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

// ---------------------
// ✅ CORS FIX (correct order)
// ---------------------
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Middleware
app.use(express.json());

// Read env variables
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

// Connect MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected ✔"))
  .catch((err) => console.log("MongoDB error ❌", err));

// Import Routes & Middlewares
const authRoutes = require("./routes/auth");
const articleRoutes = require("./routes/articles");
const auth = require("./middleware/auth");
const admin = require("./middleware/admin");

// Routes
app.use("/auth", authRoutes);
app.use("/articles", articleRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("Backend running with .env and MongoDB! 🚀");
});

// Example protected route
app.get("/protected", auth, (req, res) => {
  res.json({
    message: "You accessed a protected route!",
    user: req.user,
  });
});

// Example admin route
app.get("/admin-only", auth, admin, (req, res) => {
  res.json({
    message: "You are an admin! 🎉",
    user: req.user,
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
