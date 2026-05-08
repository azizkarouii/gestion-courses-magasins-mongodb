const mongoose = require("mongoose");

const produitSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    categorie_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Categorie",
      required: true
    },
    prix_moyen: { type: Number, required: true },
    unite: { type: String, default: "unite" },
    marque: { type: String, default: null },
    disponible: { type: Boolean, default: true },
    magasins_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Magasin" }],
    derniere_modification: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Produit", produitSchema, "produits");
