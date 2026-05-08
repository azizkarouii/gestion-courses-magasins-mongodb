const mongoose = require("mongoose");

const ligneCommandeSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true },
    quantite: { type: Number, required: true },
    unite: { type: String, default: "unite" },
    prix_unitaire: { type: Number, required: true },
    categorie: { type: String },
    achete: { type: Boolean, default: false },
    urgent: { type: Boolean, default: false }
  },
  { _id: false }
);

const listeSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["hebdomadaire", "journaliere", "instantanee"],
      required: true
    },
    utilisateur_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: true
    },
    magasin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Magasin",
      default: null
    },
    date_creation: { type: Date, default: Date.now },
    date_debut: { type: Date },
    date_fin: { type: Date },
    date_cible: { type: Date },
    statut: {
      type: String,
      enum: ["planifie", "en_cours", "termine"],
      default: "planifie"
    },
    cout_total: { type: Number, default: 0 },
    produits: { type: [ligneCommandeSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Liste", listeSchema, "listes_embedding");
