const express = require("express");
const Liste = require("../models/Liste");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    const data = await Liste.find({ utilisateur_id: req.userId })
      .populate("magasin_id", "nom adresse type horaires note_moyenne")
      .sort({ date_creation: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/type/:type", async (req, res) => {
  try {
    const data = await Liste.find({ type: req.params.type, utilisateur_id: req.userId })
      .populate("magasin_id", "nom adresse type horaires note_moyenne")
      .sort({ date_creation: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const item = await Liste.findById(req.params.id).populate("magasin_id", "nom adresse type horaires note_moyenne");
    if (!item || item.utilisateur_id.toString() !== req.userId) {
      return res.status(404).json({ message: "Liste not found" });
    }
    return res.json(item);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    // ensure the liste is created for the authenticated user
    const payload = Object.assign({}, req.body, { utilisateur_id: req.userId });
    const created = await Liste.create(payload);
    const populated = await created.populate("magasin_id", "nom adresse type horaires note_moyenne");
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const item = await Liste.findById(req.params.id);
    if (!item || item.utilisateur_id.toString() !== req.userId) {
      return res.status(404).json({ message: "Liste not found" });
    }
    const updated = await Liste.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    return res.json(await updated.populate("magasin_id", "nom adresse type horaires note_moyenne"));
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const item = await Liste.findById(req.params.id);
    if (!item || item.utilisateur_id.toString() !== req.userId) {
      return res.status(404).json({ message: "Liste not found" });
    }
    await Liste.findByIdAndDelete(req.params.id);
    return res.json({ message: "Liste deleted" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
