// ============================================================
// APPLICATION DE GESTION INTELLIGENTE DES COURSES - MongoDB
// Ecole Polytechnique de Sousse - A.U 2025-2026
// ============================================================

// 1. CRÉATION DE LA BASE DE DONNÉES
use("gestion_courses");

// ============================================================
// APPROCHE 1 : EMBEDDING
// Les produits sont intégrés directement dans les listes
// Justification : lecture rapide, données cohésives, pas de jointure
// ============================================================

db.listes_embedding.drop();
db.listes_embedding.insertMany([
  {
    _id: ObjectId("650000000000000000000001"),
    titre: "Courses hebdomadaires semaine 1",
    type: "hebdomadaire",
    date_creation: ISODate("2025-01-06T08:00:00Z"),
    date_debut: ISODate("2025-01-06T00:00:00Z"),
    date_fin: ISODate("2025-01-12T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 47.85,
    statut: "en_cours",
    produits: [
      { nom: "Lait entier", quantite: 2, unite: "litre", prix_unitaire: 1.20, categorie: "Produits laitiers", achete: true, urgent: false },
      { nom: "Pain de mie", quantite: 1, unite: "paquet", prix_unitaire: 1.80, categorie: "Boulangerie", achete: true, urgent: false },
      { nom: "Poulet entier", quantite: 1, unite: "kg", prix_unitaire: 8.50, categorie: "Viandes", achete: false, urgent: false },
      { nom: "Tomates", quantite: 1, unite: "kg", prix_unitaire: 2.30, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Yaourt nature", quantite: 6, unite: "pot", prix_unitaire: 0.60, categorie: "Produits laitiers", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000002"),
    titre: "Courses hebdomadaires semaine 2",
    type: "hebdomadaire",
    date_creation: ISODate("2025-01-13T08:00:00Z"),
    date_debut: ISODate("2025-01-13T00:00:00Z"),
    date_fin: ISODate("2025-01-19T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 62.40,
    statut: "planifie",
    produits: [
      { nom: "Beurre", quantite: 2, unite: "250g", prix_unitaire: 2.10, categorie: "Produits laitiers", achete: false, urgent: false },
      { nom: "Oeufs", quantite: 12, unite: "unité", prix_unitaire: 0.25, categorie: "Oeufs", achete: false, urgent: false },
      { nom: "Farine", quantite: 1, unite: "kg", prix_unitaire: 0.90, categorie: "Épicerie", achete: false, urgent: false },
      { nom: "Sucre", quantite: 1, unite: "kg", prix_unitaire: 1.10, categorie: "Épicerie", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000003"),
    titre: "Courses du lundi",
    type: "journaliere",
    date_creation: ISODate("2025-01-20T07:30:00Z"),
    date_cible: ISODate("2025-01-20T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000002"),
    cout_total: 15.60,
    statut: "termine",
    produits: [
      { nom: "Bananes", quantite: 1, unite: "kg", prix_unitaire: 1.90, categorie: "Fruits", achete: true, urgent: false },
      { nom: "Eau minérale", quantite: 6, unite: "bouteille", prix_unitaire: 0.50, categorie: "Boissons", achete: true, urgent: false },
      { nom: "Fromage râpé", quantite: 1, unite: "200g", prix_unitaire: 2.80, categorie: "Produits laitiers", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000004"),
    titre: "Courses urgentes - soirée",
    type: "instantanee",
    date_creation: ISODate("2025-01-21T18:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000003"),
    cout_total: 8.50,
    statut: "en_cours",
    produits: [
      { nom: "Sel", quantite: 1, unite: "kg", prix_unitaire: 0.60, categorie: "Épicerie", achete: false, urgent: true },
      { nom: "Huile d'olive", quantite: 1, unite: "litre", prix_unitaire: 5.90, categorie: "Épicerie", achete: false, urgent: true }
    ]
  },
  {
    _id: ObjectId("650000000000000000000005"),
    titre: "Courses hebdomadaires semaine 3",
    type: "hebdomadaire",
    date_creation: ISODate("2025-01-27T08:00:00Z"),
    date_debut: ISODate("2025-01-27T00:00:00Z"),
    date_fin: ISODate("2025-02-02T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 55.20,
    statut: "planifie",
    produits: [
      { nom: "Riz basmati", quantite: 2, unite: "kg", prix_unitaire: 2.50, categorie: "Épicerie", achete: false, urgent: false },
      { nom: "Pâtes", quantite: 3, unite: "500g", prix_unitaire: 1.20, categorie: "Épicerie", achete: false, urgent: false },
      { nom: "Sauce tomate", quantite: 4, unite: "boîte", prix_unitaire: 0.85, categorie: "Conserves", achete: false, urgent: false },
      { nom: "Thon en boîte", quantite: 6, unite: "boîte", prix_unitaire: 1.50, categorie: "Conserves", achete: false, urgent: false },
      { nom: "Café moulu", quantite: 1, unite: "250g", prix_unitaire: 3.80, categorie: "Boissons", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000006"),
    titre: "Courses du mercredi",
    type: "journaliere",
    date_creation: ISODate("2025-02-05T09:00:00Z"),
    date_cible: ISODate("2025-02-05T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000002"),
    cout_total: 22.30,
    statut: "en_cours",
    produits: [
      { nom: "Steak haché", quantite: 500, unite: "g", prix_unitaire: 6.90, categorie: "Viandes", achete: false, urgent: false },
      { nom: "Courgettes", quantite: 1, unite: "kg", prix_unitaire: 2.10, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Oranges", quantite: 2, unite: "kg", prix_unitaire: 1.80, categorie: "Fruits", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000007"),
    titre: "Achat rapide - manque de stock",
    type: "instantanee",
    date_creation: ISODate("2025-02-10T11:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000004"),
    cout_total: 5.20,
    statut: "termine",
    produits: [
      { nom: "Savon liquide", quantite: 1, unite: "litre", prix_unitaire: 2.90, categorie: "Hygiène", achete: true, urgent: true },
      { nom: "Papier toilette", quantite: 6, unite: "rouleau", prix_unitaire: 0.38, categorie: "Hygiène", achete: true, urgent: true }
    ]
  },
  {
    _id: ObjectId("650000000000000000000008"),
    titre: "Courses hebdomadaires semaine 4",
    type: "hebdomadaire",
    date_creation: ISODate("2025-02-10T08:00:00Z"),
    date_debut: ISODate("2025-02-10T00:00:00Z"),
    date_fin: ISODate("2025-02-16T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000003"),
    cout_total: 78.90,
    statut: "en_cours",
    produits: [
      { nom: "Saumon frais", quantite: 600, unite: "g", prix_unitaire: 12.50, categorie: "Poissons", achete: false, urgent: false },
      { nom: "Brocoli", quantite: 1, unite: "kg", prix_unitaire: 2.40, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Jus d'orange", quantite: 2, unite: "litre", prix_unitaire: 2.20, categorie: "Boissons", achete: true, urgent: false },
      { nom: "Céréales", quantite: 1, unite: "500g", prix_unitaire: 3.50, categorie: "Petit-déjeuner", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000009"),
    titre: "Courses vendredi",
    type: "journaliere",
    date_creation: ISODate("2025-02-14T10:00:00Z"),
    date_cible: ISODate("2025-02-14T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 31.50,
    statut: "termine",
    produits: [
      { nom: "Agneau", quantite: 1.5, unite: "kg", prix_unitaire: 14.00, categorie: "Viandes", achete: true, urgent: false },
      { nom: "Pommes de terre", quantite: 2, unite: "kg", prix_unitaire: 1.20, categorie: "Légumes", achete: true, urgent: false },
      { nom: "Citrons", quantite: 0.5, unite: "kg", prix_unitaire: 2.00, categorie: "Fruits", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000010"),
    titre: "Courses urgentes matin",
    type: "instantanee",
    date_creation: ISODate("2025-02-18T06:30:00Z"),
    utilisateur_id: ObjectId("660000000000000000000005"),
    cout_total: 4.10,
    statut: "termine",
    produits: [
      { nom: "Lait demi-écrémé", quantite: 1, unite: "litre", prix_unitaire: 1.10, categorie: "Produits laitiers", achete: true, urgent: true },
      { nom: "Croissants", quantite: 4, unite: "unité", prix_unitaire: 0.75, categorie: "Boulangerie", achete: true, urgent: true }
    ]
  },
  {
    _id: ObjectId("650000000000000000000011"),
    titre: "Courses hebdomadaires semaine 5",
    type: "hebdomadaire",
    date_creation: ISODate("2025-02-17T08:00:00Z"),
    date_debut: ISODate("2025-02-17T00:00:00Z"),
    date_fin: ISODate("2025-02-23T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000002"),
    cout_total: 42.60,
    statut: "planifie",
    produits: [
      { nom: "Dinde", quantite: 1, unite: "kg", prix_unitaire: 9.90, categorie: "Viandes", achete: false, urgent: false },
      { nom: "Carottes", quantite: 1, unite: "kg", prix_unitaire: 1.20, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Poireaux", quantite: 3, unite: "unité", prix_unitaire: 0.80, categorie: "Légumes", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000012"),
    titre: "Courses samedi",
    type: "journaliere",
    date_creation: ISODate("2025-02-22T09:00:00Z"),
    date_cible: ISODate("2025-02-22T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000003"),
    cout_total: 18.75,
    statut: "en_cours",
    produits: [
      { nom: "Pizza surgelée", quantite: 2, unite: "unité", prix_unitaire: 3.50, categorie: "Surgelés", achete: false, urgent: false },
      { nom: "Glace vanille", quantite: 1, unite: "500g", prix_unitaire: 3.20, categorie: "Surgelés", achete: false, urgent: false },
      { nom: "Chips", quantite: 3, unite: "paquet", prix_unitaire: 1.80, categorie: "Snacks", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000013"),
    titre: "Courses urgentes soirée raclette",
    type: "instantanee",
    date_creation: ISODate("2025-02-25T16:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000004"),
    cout_total: 25.80,
    statut: "en_cours",
    produits: [
      { nom: "Fromage raclette", quantite: 1, unite: "kg", prix_unitaire: 12.00, categorie: "Produits laitiers", achete: false, urgent: true },
      { nom: "Pommes de terre", quantite: 2, unite: "kg", prix_unitaire: 1.20, categorie: "Légumes", achete: true, urgent: true },
      { nom: "Charcuterie", quantite: 200, unite: "g", prix_unitaire: 4.50, categorie: "Charcuterie", achete: false, urgent: true }
    ]
  },
  {
    _id: ObjectId("650000000000000000000014"),
    titre: "Courses hebdomadaires semaine 6",
    type: "hebdomadaire",
    date_creation: ISODate("2025-02-24T08:00:00Z"),
    date_debut: ISODate("2025-02-24T00:00:00Z"),
    date_fin: ISODate("2025-03-02T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000005"),
    cout_total: 93.20,
    statut: "planifie",
    produits: [
      { nom: "Côte de boeuf", quantite: 1, unite: "kg", prix_unitaire: 18.00, categorie: "Viandes", achete: false, urgent: false },
      { nom: "Champignons", quantite: 500, unite: "g", prix_unitaire: 3.20, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Crème fraîche", quantite: 2, unite: "200ml", prix_unitaire: 1.80, categorie: "Produits laitiers", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000015"),
    titre: "Courses lundi soir",
    type: "journaliere",
    date_creation: ISODate("2025-03-03T17:00:00Z"),
    date_cible: ISODate("2025-03-03T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 12.40,
    statut: "termine",
    produits: [
      { nom: "Poisson pané", quantite: 8, unite: "unité", prix_unitaire: 0.90, categorie: "Surgelés", achete: true, urgent: false },
      { nom: "Petits pois", quantite: 1, unite: "boîte", prix_unitaire: 1.20, categorie: "Conserves", achete: true, urgent: false },
      { nom: "Ketchup", quantite: 1, unite: "bouteille", prix_unitaire: 2.10, categorie: "Condiments", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000016"),
    titre: "Réapprovisionnement rapide",
    type: "instantanee",
    date_creation: ISODate("2025-03-07T14:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000002"),
    cout_total: 9.50,
    statut: "termine",
    produits: [
      { nom: "Lessive liquide", quantite: 1, unite: "2L", prix_unitaire: 6.90, categorie: "Entretien", achete: true, urgent: true },
      { nom: "Éponges", quantite: 3, unite: "unité", prix_unitaire: 0.80, categorie: "Entretien", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000017"),
    titre: "Courses hebdomadaires semaine 7",
    type: "hebdomadaire",
    date_creation: ISODate("2025-03-03T08:00:00Z"),
    date_debut: ISODate("2025-03-03T00:00:00Z"),
    date_fin: ISODate("2025-03-09T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000003"),
    cout_total: 67.10,
    statut: "termine",
    produits: [
      { nom: "Merguez", quantite: 500, unite: "g", prix_unitaire: 5.50, categorie: "Charcuterie", achete: true, urgent: false },
      { nom: "Couscous", quantite: 1, unite: "kg", prix_unitaire: 1.80, categorie: "Épicerie", achete: true, urgent: false },
      { nom: "Harissa", quantite: 2, unite: "boîte", prix_unitaire: 0.90, categorie: "Condiments", achete: true, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000018"),
    titre: "Courses jeudi",
    type: "journaliere",
    date_creation: ISODate("2025-03-13T10:00:00Z"),
    date_cible: ISODate("2025-03-13T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000004"),
    cout_total: 27.80,
    statut: "en_cours",
    produits: [
      { nom: "Crevettes", quantite: 500, unite: "g", prix_unitaire: 9.90, categorie: "Poissons", achete: false, urgent: false },
      { nom: "Salade verte", quantite: 2, unite: "unité", prix_unitaire: 1.20, categorie: "Légumes", achete: false, urgent: false },
      { nom: "Vinaigrette", quantite: 1, unite: "bouteille", prix_unitaire: 2.30, categorie: "Condiments", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000019"),
    titre: "Courses urgentes bébé",
    type: "instantanee",
    date_creation: ISODate("2025-03-15T08:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000005"),
    cout_total: 18.40,
    statut: "termine",
    produits: [
      { nom: "Lait infantile", quantite: 2, unite: "boîte", prix_unitaire: 7.50, categorie: "Bébé", achete: true, urgent: true },
      { nom: "Couches", quantite: 1, unite: "paquet", prix_unitaire: 8.90, categorie: "Bébé", achete: true, urgent: true }
    ]
  },
  {
    _id: ObjectId("650000000000000000000020"),
    titre: "Courses hebdomadaires semaine 8",
    type: "hebdomadaire",
    date_creation: ISODate("2025-03-10T08:00:00Z"),
    date_debut: ISODate("2025-03-10T00:00:00Z"),
    date_fin: ISODate("2025-03-16T23:59:59Z"),
    utilisateur_id: ObjectId("660000000000000000000001"),
    cout_total: 51.30,
    statut: "planifie",
    produits: [
      { nom: "Jambon blanc", quantite: 200, unite: "g", prix_unitaire: 3.20, categorie: "Charcuterie", achete: false, urgent: false },
      { nom: "Emmental", quantite: 300, unite: "g", prix_unitaire: 4.50, categorie: "Produits laitiers", achete: false, urgent: false },
      { nom: "Moutarde", quantite: 1, unite: "200g", prix_unitaire: 1.50, categorie: "Condiments", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000021"),
    titre: "Courses samedi après-midi",
    type: "journaliere",
    date_creation: ISODate("2025-03-22T14:00:00Z"),
    date_cible: ISODate("2025-03-22T00:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000002"),
    cout_total: 34.90,
    statut: "planifie",
    produits: [
      { nom: "Fraises", quantite: 500, unite: "g", prix_unitaire: 4.50, categorie: "Fruits", achete: false, urgent: false },
      { nom: "Crème chantilly", quantite: 2, unite: "bombe", prix_unitaire: 2.80, categorie: "Produits laitiers", achete: false, urgent: false },
      { nom: "Tarte aux fruits", quantite: 1, unite: "unité", prix_unitaire: 8.90, categorie: "Pâtisserie", achete: false, urgent: false }
    ]
  },
  {
    _id: ObjectId("650000000000000000000022"),
    titre: "Achat express boisson",
    type: "instantanee",
    date_creation: ISODate("2025-03-28T20:00:00Z"),
    utilisateur_id: ObjectId("660000000000000000000003"),
    cout_total: 7.60,
    statut: "termine",
    produits: [
      { nom: "Coca-Cola", quantite: 2, unite: "litre", prix_unitaire: 1.80, categorie: "Boissons", achete: true, urgent: true },
      { nom: "Jus de pomme", quantite: 1, unite: "litre", prix_unitaire: 1.50, categorie: "Boissons", achete: true, urgent: true }
    ]
  }
]);

// ============================================================
// APPROCHE 2 : REFERENCING
// Collections séparées avec références (ObjectId)
// ============================================================

// --- COLLECTION : utilisateurs ---
db.utilisateurs.drop();
db.utilisateurs.insertMany([
  { _id: ObjectId("660000000000000000000001"), nom: "Ben Ali", prenom: "Ahmed", email: "ahmed.benali@email.com", telephone: "+21650000001", date_inscription: ISODate("2024-01-15T00:00:00Z"), actif: true },
  { _id: ObjectId("660000000000000000000002"), nom: "Trabelsi", prenom: "Sonia", email: "sonia.trabelsi@email.com", telephone: "+21650000002", date_inscription: ISODate("2024-02-10T00:00:00Z"), actif: true },
  { _id: ObjectId("660000000000000000000003"), nom: "Mbarki", prenom: "Youssef", email: "youssef.mbarki@email.com", telephone: "+21650000003", date_inscription: ISODate("2024-03-05T00:00:00Z"), actif: true },
  { _id: ObjectId("660000000000000000000004"), nom: "Chaari", prenom: "Fatma", email: "fatma.chaari@email.com", telephone: "+21650000004", date_inscription: ISODate("2024-04-20T00:00:00Z"), actif: false },
  { _id: ObjectId("660000000000000000000005"), nom: "Belhaj", prenom: "Khalil", email: "khalil.belhaj@email.com", telephone: "+21650000005", date_inscription: ISODate("2024-05-01T00:00:00Z"), actif: true }
]);

// --- COLLECTION : categories ---
db.categories.drop();
db.categories.insertMany([
  { _id: ObjectId("670000000000000000000001"), nom: "Produits laitiers", description: "Lait, fromages, yaourts, beurre" },
  { _id: ObjectId("670000000000000000000002"), nom: "Viandes", description: "Boeuf, agneau, volaille" },
  { _id: ObjectId("670000000000000000000003"), nom: "Légumes", description: "Légumes frais et de saison" },
  { _id: ObjectId("670000000000000000000004"), nom: "Fruits", description: "Fruits frais de saison" },
  { _id: ObjectId("670000000000000000000005"), nom: "Épicerie", description: "Riz, pâtes, farine, huile" },
  { _id: ObjectId("670000000000000000000006"), nom: "Boissons", description: "Eau, jus, sodas" },
  { _id: ObjectId("670000000000000000000007"), nom: "Poissons", description: "Poissons et fruits de mer" },
  { _id: ObjectId("670000000000000000000008"), nom: "Surgelés", description: "Plats et légumes surgelés" },
  { _id: ObjectId("670000000000000000000009"), nom: "Hygiène", description: "Produits de soin personnel" },
  { _id: ObjectId("670000000000000000000010"), nom: "Entretien", description: "Produits ménagers" },
  { _id: ObjectId("670000000000000000000011"), nom: "Boulangerie", description: "Pain, viennoiseries" },
  { _id: ObjectId("670000000000000000000012"), nom: "Conserves", description: "Boîtes de conserve" },
  { _id: ObjectId("670000000000000000000013"), nom: "Condiments", description: "Sauces, épices, moutarde" },
  { _id: ObjectId("670000000000000000000014"), nom: "Bébé", description: "Produits pour bébés" },
  { _id: ObjectId("670000000000000000000015"), nom: "Snacks", description: "Chips, biscuits, gâteaux apéritif" }
]);

// --- COLLECTION : magasins ---
db.magasins.drop();
db.magasins.insertMany([
  { _id: ObjectId("680000000000000000000001"), nom: "Carrefour Sousse", adresse: "Route de Tunis, Sousse", type: "hypermarché", horaires: "08:00-22:00", note_moyenne: 4.2 },
  { _id: ObjectId("680000000000000000000002"), nom: "Monoprix Centre", adresse: "Avenue Bourguiba, Sousse", type: "supermarché", horaires: "08:00-21:00", note_moyenne: 3.9 },
  { _id: ObjectId("680000000000000000000003"), nom: "MG Supermarché", adresse: "Sahloul, Sousse", type: "supermarché", horaires: "07:00-23:00", note_moyenne: 4.5 },
  { _id: ObjectId("680000000000000000000004"), nom: "Marché central", adresse: "Médina de Sousse", type: "marché", horaires: "06:00-14:00", note_moyenne: 4.7 },
  { _id: ObjectId("680000000000000000000005"), nom: "LIDL Sousse", adresse: "Zone industrielle, Sousse", type: "discount", horaires: "08:00-21:00", note_moyenne: 4.0 }
]);

// --- COLLECTION : produits (avec références) ---
db.produits.drop();
db.produits.insertMany([
  { _id: ObjectId("690000000000000000000001"), nom: "Lait entier", categorie_id: ObjectId("670000000000000000000001"), prix_moyen: 1.20, unite: "litre", marque: "Vitalait", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003")] },
  { _id: ObjectId("690000000000000000000002"), nom: "Poulet entier", categorie_id: ObjectId("670000000000000000000002"), prix_moyen: 8.50, unite: "kg", marque: "Ferme locale", disponible: true, magasins_ids: [ObjectId("680000000000000000000004"), ObjectId("680000000000000000000001")] },
  { _id: ObjectId("690000000000000000000003"), nom: "Tomates", categorie_id: ObjectId("670000000000000000000003"), prix_moyen: 2.30, unite: "kg", marque: null, disponible: true, magasins_ids: [ObjectId("680000000000000000000004"), ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002")] },
  { _id: ObjectId("690000000000000000000004"), nom: "Bananes", categorie_id: ObjectId("670000000000000000000004"), prix_moyen: 1.90, unite: "kg", marque: null, disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000005"), nom: "Riz basmati", categorie_id: ObjectId("670000000000000000000005"), prix_moyen: 2.50, unite: "kg", marque: "Uncle Ben's", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000006"), nom: "Eau minérale", categorie_id: ObjectId("670000000000000000000006"), prix_moyen: 0.50, unite: "bouteille", marque: "Safia", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000007"), nom: "Saumon frais", categorie_id: ObjectId("670000000000000000000007"), prix_moyen: 12.50, unite: "g", marque: null, disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000004")] },
  { _id: ObjectId("690000000000000000000008"), nom: "Pizza surgelée", categorie_id: ObjectId("670000000000000000000008"), prix_moyen: 3.50, unite: "unité", marque: "Buitoni", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000009"), nom: "Savon liquide", categorie_id: ObjectId("670000000000000000000009"), prix_moyen: 2.90, unite: "litre", marque: "Dettol", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003")] },
  { _id: ObjectId("690000000000000000000010"), nom: "Lessive liquide", categorie_id: ObjectId("670000000000000000000010"), prix_moyen: 6.90, unite: "2L", marque: "Ariel", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000011"), nom: "Pain de mie", categorie_id: ObjectId("670000000000000000000011"), prix_moyen: 1.80, unite: "paquet", marque: "Harry's", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003")] },
  { _id: ObjectId("690000000000000000000012"), nom: "Sauce tomate", categorie_id: ObjectId("670000000000000000000012"), prix_moyen: 0.85, unite: "boîte", marque: "Mutti", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000013"), nom: "Harissa", categorie_id: ObjectId("670000000000000000000013"), prix_moyen: 0.90, unite: "boîte", marque: "Tunisie", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000004")] },
  { _id: ObjectId("690000000000000000000014"), nom: "Lait infantile", categorie_id: ObjectId("670000000000000000000014"), prix_moyen: 7.50, unite: "boîte", marque: "Blédina", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002")] },
  { _id: ObjectId("690000000000000000000015"), nom: "Chips", categorie_id: ObjectId("670000000000000000000015"), prix_moyen: 1.80, unite: "paquet", marque: "Lay's", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000005")] },
  { _id: ObjectId("690000000000000000000016"), nom: "Yaourt nature", categorie_id: ObjectId("670000000000000000000001"), prix_moyen: 0.60, unite: "pot", marque: "Danone", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002")] },
  { _id: ObjectId("690000000000000000000017"), nom: "Beurre", categorie_id: ObjectId("670000000000000000000001"), prix_moyen: 2.10, unite: "250g", marque: "Elle & Vire", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003")] },
  { _id: ObjectId("690000000000000000000018"), nom: "Couscous", categorie_id: ObjectId("670000000000000000000005"), prix_moyen: 1.80, unite: "kg", marque: "Tabouna", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000004")] },
  { _id: ObjectId("690000000000000000000019"), nom: "Café moulu", categorie_id: ObjectId("670000000000000000000006"), prix_moyen: 3.80, unite: "250g", marque: "Lavazza", disponible: false, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002")] },
  { _id: ObjectId("690000000000000000000020"), nom: "Steak haché", categorie_id: ObjectId("670000000000000000000002"), prix_moyen: 6.90, unite: "g", marque: "Boucherie locale", disponible: true, magasins_ids: [ObjectId("680000000000000000000004"), ObjectId("680000000000000000000001")] },
  { _id: ObjectId("690000000000000000000021"), nom: "Fromage raclette", categorie_id: ObjectId("670000000000000000000001"), prix_moyen: 12.00, unite: "kg", marque: "Milkana", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002")] },
  { _id: ObjectId("690000000000000000000022"), nom: "Pâtes", categorie_id: ObjectId("670000000000000000000005"), prix_moyen: 1.20, unite: "500g", marque: "Barilla", disponible: true, magasins_ids: [ObjectId("680000000000000000000001"), ObjectId("680000000000000000000002"), ObjectId("680000000000000000000003"), ObjectId("680000000000000000000005")] }
]);

// --- COLLECTION : listes_ref (avec références) ---
db.listes_ref.drop();
db.listes_ref.insertMany([
  { _id: ObjectId("6a0000000000000000000001"), titre: "Courses semaine 1 - référencées", type: "hebdomadaire", utilisateur_id: ObjectId("660000000000000000000001"), date_creation: ISODate("2025-01-06T08:00:00Z"), statut: "termine", cout_total: 47.85, produits_ids: [ObjectId("690000000000000000000001"), ObjectId("690000000000000000000002"), ObjectId("690000000000000000000003")] },
  { _id: ObjectId("6a0000000000000000000002"), titre: "Courses semaine 2 - référencées", type: "hebdomadaire", utilisateur_id: ObjectId("660000000000000000000002"), date_creation: ISODate("2025-01-13T08:00:00Z"), statut: "planifie", cout_total: 62.40, produits_ids: [ObjectId("690000000000000000000005"), ObjectId("690000000000000000000011"), ObjectId("690000000000000000000022")] },
  { _id: ObjectId("6a0000000000000000000003"), titre: "Courses du lundi ref", type: "journaliere", utilisateur_id: ObjectId("660000000000000000000003"), date_creation: ISODate("2025-01-20T07:30:00Z"), statut: "termine", cout_total: 15.60, produits_ids: [ObjectId("690000000000000000000004"), ObjectId("690000000000000000000006")] },
  { _id: ObjectId("6a0000000000000000000004"), titre: "Urgence ref", type: "instantanee", utilisateur_id: ObjectId("660000000000000000000004"), date_creation: ISODate("2025-01-21T18:00:00Z"), statut: "en_cours", cout_total: 8.50, produits_ids: [ObjectId("690000000000000000000009"), ObjectId("690000000000000000000010")] },
  { _id: ObjectId("6a0000000000000000000005"), titre: "Courses semaine 3 ref", type: "hebdomadaire", utilisateur_id: ObjectId("660000000000000000000005"), date_creation: ISODate("2025-01-27T08:00:00Z"), statut: "planifie", cout_total: 55.20, produits_ids: [ObjectId("690000000000000000000005"), ObjectId("690000000000000000000012"), ObjectId("690000000000000000000018")] }
]);

print("✅ Base de données 'gestion_courses' créée avec succès !");
print("✅ Collections créées : listes_embedding, utilisateurs, categories, magasins, produits, listes_ref");
