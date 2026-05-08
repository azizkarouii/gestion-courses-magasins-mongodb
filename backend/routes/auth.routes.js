const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Utilisateur = require("../models/Utilisateur");

const router = express.Router();
const secret = process.env.JWT_SECRET || "changeme_secret";

router.post("/register", async (req, res) => {
  try {
    const { nom, prenom, email, telephone, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const existing = await Utilisateur.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await Utilisateur.create({ nom, prenom, email, telephone, password: hashed });

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: "7d" });
    const safe = user.toObject();
    delete safe.password;
    res.status(201).json({ token, user: safe });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const user = await Utilisateur.findOne({ email });
    if (!user || !user.password) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: "7d" });
    const safe = user.toObject();
    delete safe.password;
    res.json({ token, user: safe });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
