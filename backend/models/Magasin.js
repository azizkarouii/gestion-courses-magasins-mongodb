const mongoose = require("mongoose");

const magasinSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    adresse: { type: String, default: "" },
    type: { type: String, default: "" },
    horaires: { type: String, default: "" },
    note_moyenne: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Magasin", magasinSchema, "magasins");
