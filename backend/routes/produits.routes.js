const express = require("express");
const Produit = require("../models/Produit");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const data = await Produit.find()
      .populate("categorie_id", "nom description")
      .populate("magasins_ids", "nom adresse type note_moyenne")
      .sort({ nom: 1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/magasin/:magasinId", async (req, res) => {
  try {
    const data = await Produit.find({ magasins_ids: req.params.magasinId })
      .populate("categorie_id", "nom description")
      .populate("magasins_ids", "nom adresse type note_moyenne")
      .sort({ nom: 1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Produit.findById(req.params.id)
      .populate("categorie_id", "nom description")
      .populate("magasins_ids", "nom adresse type note_moyenne");
    if (!item) {
      return res.status(404).json({ message: "Produit not found" });
    }
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const created = await Produit.create(req.body);
    res.status(201).json(created);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const payload = { ...req.body, derniere_modification: new Date() };
    const updated = await Produit.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ message: "Produit not found" });
    }
    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Produit.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Produit not found" });
    }
    return res.json({ message: "Produit deleted" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
