const mongoose = require("mongoose");

const utilisateurSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    prenom: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, unique: true, lowercase: true },
    password: { type: String },
    telephone: { type: String },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    date_inscription: { type: Date, default: Date.now },
    actif: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Utilisateur", utilisateurSchema, "utilisateurs");
