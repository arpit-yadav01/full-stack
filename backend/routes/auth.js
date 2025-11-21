const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();

/*
  REGISTER
*/
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Email & password required" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ error: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
    });

    res.json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.log("Register error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  LOGIN
*/
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Email & password are required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Wrong password" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
  } catch (err) {
    console.log("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  CREATE FIRST ADMIN (use once)
*/
router.post("/create-first-admin", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const adminUser = await User.create({
      name,
      email,
      password: hashed,
      role: "admin",
    });

    res.json({
      success: true,
      message: "Initial admin created",
      admin: adminUser,
    });

  } catch (err) {
    console.log("create-first-admin error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  MAKE ADMIN (admin only)
*/
router.post("/make-admin", auth, admin, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ error: "User not found" });

    user.role = "admin";
    await user.save();

    res.json({
      success: true,
      message: `${email} is now an admin`,
    });
  } catch (err) {
    console.log("Make admin error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  LIST ALL USERS (admin only)
*/
router.get("/users", auth, admin, async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.json({
      success: true,
      count: users.length,
      users,
    });

  } catch (err) {
    console.log("List users error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
