const express = require("express");
const Utilisateur = require("../models/Utilisateur");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const data = await Utilisateur.find().sort({ nom: 1, prenom: 1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Utilisateur.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Utilisateur not found" });
    }
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const created = await Utilisateur.create(req.body);
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updated = await Utilisateur.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ message: "Utilisateur not found" });
    }
    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Utilisateur.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Utilisateur not found" });
    }
    return res.json({ message: "Utilisateur deleted" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
