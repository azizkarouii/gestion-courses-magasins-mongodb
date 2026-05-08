// ============================================================
// FICHIER DE REQUÊTES MONGODB - GESTION DES COURSES
// Ecole Polytechnique de Sousse - A.U 2025-2026
// ============================================================

use("gestion_courses");

// ============================================================
// PARTIE 1 : 10 REQUÊTES D'INTERROGATION (find)
// ============================================================

// Requête 1 : Trouver toutes les listes hebdomadaires
db.listes_embedding.find({ type: "hebdomadaire" });

// Requête 2 : Trouver les listes avec un coût total supérieur à 50 DT
db.listes_embedding.find({ cout_total: { $gt: 50 } });

// Requête 3 : Trouver toutes les listes dont le statut est "en_cours"
db.listes_embedding.find({ statut: "en_cours" });

// Requête 4 : Trouver les listes contenant au moins un produit urgent
db.listes_embedding.find({ "produits.urgent": true });

// Requête 5 : Trouver les listes instantanées terminées (projection des champs titre et cout_total)
db.listes_embedding.find(
  { type: "instantanee", statut: "termine" },
  { titre: 1, cout_total: 1, _id: 0 }
);

// Requête 6 : Trouver tous les produits disponibles dans la catégorie "Produits laitiers"
db.produits.find(
  { categorie_id: ObjectId("670000000000000000000001"), disponible: true },
  { nom: 1, prix_moyen: 1, marque: 1, _id: 0 }
);

// Requête 7 : Trouver les listes créées en janvier 2025
db.listes_embedding.find({
  date_creation: {
    $gte: ISODate("2025-01-01T00:00:00Z"),
    $lt: ISODate("2025-02-01T00:00:00Z")
  }
});

// Requête 8 : Trouver les magasins de type "supermarché" avec une note >= 4
db.magasins.find(
  { type: "supermarché", note_moyenne: { $gte: 4 } },
  { nom: 1, adresse: 1, note_moyenne: 1, _id: 0 }
);

// Requête 9 : Trouver les listes contenant un produit dont la catégorie est "Viandes"
db.listes_embedding.find({ "produits.categorie": "Viandes" });

// Requête 10 : Trouver tous les utilisateurs actifs (trié par nom)
db.utilisateurs.find(
  { actif: true },
  { nom: 1, prenom: 1, email: 1, _id: 0 }
).sort({ nom: 1 });


// ============================================================
// PARTIE 2 : 2 REQUÊTES AVEC $exists
// ============================================================

// Requête $exists 1 : Listes qui ont un champ "date_cible" (listes journalières)
db.listes_embedding.find({ date_cible: { $exists: true } });

// Requête $exists 2 : Produits qui N'ONT PAS de marque renseignée
db.produits.find({ marque: { $exists: false } });

// Variante : Produits dont la marque est null (explicitement sans marque)
db.produits.find({ marque: null });


// ============================================================
// PARTIE 3 : 2 REQUÊTES AVEC countDocuments
// ============================================================

// Requête count 1 : Nombre total de listes par type
db.listes_embedding.countDocuments({ type: "hebdomadaire" });
db.listes_embedding.countDocuments({ type: "journaliere" });
db.listes_embedding.countDocuments({ type: "instantanee" });

// Requête count 2 : Nombre de produits disponibles
db.produits.countDocuments({ disponible: true });

// ============================================================
// PARTIE 4 : 2 REQUÊTES DE MISE À JOUR (update)
// ============================================================

// Requête update 1 : Marquer tous les produits d'une liste comme "achetés"
// (updateMany sur les produits intégrés de la liste 1)
db.listes_embedding.updateOne(
  { _id: ObjectId("650000000000000000000001") },
  { $set: { "produits.$[].achete": true, statut: "termine" } }
);

// Requête update 2 : Mettre à jour le prix moyen du produit "Saumon frais"
db.produits.updateOne(
  { nom: "Saumon frais" },
  {
    $set: { prix_moyen: 13.90 },
    $currentDate: { derniere_modification: true }
  }
);

// Requête update 3 (bonus) : Ajouter un magasin à un produit existant (updateMany)
db.produits.updateMany(
  { categorie_id: ObjectId("670000000000000000000001") },
  { $addToSet: { magasins_ids: ObjectId("680000000000000000000004") } }
);


// ============================================================
// PARTIE 5 : 2 REQUÊTES D'AGRÉGATION AVEC $lookup (jointure)
// ============================================================

// Requête $lookup 1 : Joindre les listes_ref avec les informations des utilisateurs
db.listes_ref.aggregate([
  {
    $lookup: {
      from: "utilisateurs",
      localField: "utilisateur_id",
      foreignField: "_id",
      as: "info_utilisateur"
    }
  },
  {
    $unwind: "$info_utilisateur"
  },
  {
    $project: {
      titre: 1,
      type: 1,
      cout_total: 1,
      statut: 1,
      "info_utilisateur.nom": 1,
      "info_utilisateur.prenom": 1,
      "info_utilisateur.email": 1
    }
  }
]);

// Requête $lookup 2 : Joindre les produits avec leurs catégories
db.produits.aggregate([
  {
    $lookup: {
      from: "categories",
      localField: "categorie_id",
      foreignField: "_id",
      as: "categorie_info"
    }
  },
  {
    $unwind: "$categorie_info"
  },
  {
    $project: {
      nom: 1,
      prix_moyen: 1,
      marque: 1,
      disponible: 1,
      "categorie_info.nom": 1,
      "categorie_info.description": 1
    }
  },
  {
    $sort: { "categorie_info.nom": 1, nom: 1 }
  }
]);


// ============================================================
// PARTIE 6 : 1 REQUÊTE MapReduce
// Calcul du coût total des listes par type et par utilisateur
// ============================================================

db.listes_embedding.mapReduce(
  // Fonction MAP : émet le type de liste et le coût
  function () {
    emit(
      { type: this.type, utilisateur_id: this.utilisateur_id.toString() },
      { cout: this.cout_total, nombre: 1 }
    );
  },
  // Fonction REDUCE : agrège les coûts
  function (key, values) {
    var result = { cout: 0, nombre: 0 };
    values.forEach(function (v) {
      result.cout += v.cout;
      result.nombre += v.nombre;
    });
    return result;
  },
  // Options : sortie dans une collection résultat
  {
    out: "resultat_mapreduce_couts",
    finalize: function (key, reducedValue) {
      reducedValue.cout_moyen = reducedValue.cout / reducedValue.nombre;
      return reducedValue;
    }
  }
);

// Afficher les résultats du MapReduce
db.resultat_mapreduce_couts.find().sort({ "_id.type": 1 });


// ============================================================
// REQUÊTES BONUS : Agrégations avancées
// ============================================================

// Bonus 1 : Statistiques des coûts par type de liste (avec $group)
db.listes_embedding.aggregate([
  {
    $group: {
      _id: "$type",
      cout_total: { $sum: "$cout_total" },
      cout_moyen: { $avg: "$cout_total" },
      cout_max: { $max: "$cout_total" },
      cout_min: { $min: "$cout_total" },
      nombre_listes: { $sum: 1 }
    }
  },
  { $sort: { cout_total: -1 } }
]);

// Bonus 2 : Top 3 produits les plus chers (prix moyen)
db.produits.aggregate([
  { $match: { disponible: true } },
  { $sort: { prix_moyen: -1 } },
  { $limit: 3 },
  { $project: { nom: 1, prix_moyen: 1, unite: 1, marque: 1 } }
]);

// Bonus 3 : Nombre de produits urgents par liste
db.listes_embedding.aggregate([
  { $unwind: "$produits" },
  { $match: { "produits.urgent": true } },
  {
    $group: {
      _id: "$_id",
      titre: { $first: "$titre" },
      type: { $first: "$type" },
      nb_produits_urgents: { $sum: 1 }
    }
  },
  { $sort: { nb_produits_urgents: -1 } }
]);
