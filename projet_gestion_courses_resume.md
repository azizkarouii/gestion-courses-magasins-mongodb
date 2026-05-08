# 🛒 Application de Gestion Intelligente des Courses
## Résumé du Mini-Projet — MongoDB + Angular

> **Ecole Polytechnique de Sousse** | Classe : 4INF DS Gr3 | Matière : Fondements de Big Data | A.U 2025–2026

---

## 📋 Table des matières

1. [Résumé du projet](#résumé-du-projet)
2. [Modèle de données MongoDB](#modèle-de-données-mongodb)
3. [Collections et documents](#collections-et-documents)
4. [Récapitulatif des requêtes](#récapitulatif-des-requêtes)
5. [Architecture Angular + MongoDB](#architecture-angular--mongodb)
6. [Mise en place du backend (Node.js / Express)](#mise-en-place-du-backend-nodejs--express)
7. [Structure du projet Angular](#structure-du-projet-angular)
8. [Connexion Angular ↔ MongoDB via API REST](#connexion-angular--mongodb-via-api-rest)
9. [Exemples de code Angular](#exemples-de-code-angular)
10. [Checklist des livrables](#checklist-des-livrables)

---

## 1. Résumé du projet

Le projet consiste à concevoir une **base de données NoSQL orientée document** avec MongoDB pour une application de **gestion intelligente des listes de courses**. Il couvre :

- La modélisation UML (diagramme de classes)
- L'implémentation MongoDB avec deux approches (**Embedding** et **Referencing**)
- Des requêtes avancées : `find`, `$exists`, `countDocuments`, `update`, `$lookup`, `MapReduce`

### Entités principales

| Entité | Rôle |
|---|---|
| `Utilisateur` | Acteur principal, possède des listes |
| `Liste` | Conteneur des achats (hebdomadaire / journalière / instantanée) |
| `LigneCommande` | Lien entre une liste et un produit (quantité, prix, urgent) |
| `Produit` | Article du catalogue |
| `Catégorie` | Classification des produits |
| `Magasin` | Point de vente |

---

## 2. Modèle de données MongoDB

### 2.1 Approche Embedding (documents intégrés)

Les `LigneCommande` sont **intégrées directement** dans le document `Liste`.

**Quand l'utiliser :**
- Données fortement liées (les lignes n'existent que dans le contexte de la liste)
- Lecture performante (un seul accès disque)
- Faible nombre de sous-documents (< 100 produits par liste)

```json
{
  "_id": "ObjectId(...)",
  "titre": "Courses hebdomadaires semaine 1",
  "type": "hebdomadaire",
  "utilisateur_id": "ObjectId(...)",
  "statut": "en_cours",
  "cout_total": 47.85,
  "produits": [
    { "nom": "Lait entier", "quantite": 2, "prix_unitaire": 1.20, "urgent": false, "achete": true },
    { "nom": "Poulet entier", "quantite": 1, "prix_unitaire": 8.50, "urgent": false, "achete": false }
  ]
}
```

### 2.2 Approche Referencing (références par ObjectId)

Les collections sont **reliées par des ObjectId**, évitant la duplication.

**Quand l'utiliser :**
- Relations N..N (Produit ↔ Magasin)
- Données partagées entre plusieurs documents (catalogue de produits)
- Mises à jour fréquentes (un seul endroit à modifier)

```json
// Collection: produits
{
  "_id": "ObjectId(...)",
  "nom": "Lait entier",
  "categorie_id": "ObjectId(...)",   // → référence Catégorie
  "prix_moyen": 1.20,
  "marque": "Vitalait",
  "disponible": true,
  "magasins_ids": ["ObjectId(...)", "ObjectId(...)"]  // → référence N..N
}
```

---

## 3. Collections et documents

| Collection | Approche | Nb. documents | Description |
|---|---|---|---|
| `listes_embedding` | Embedding | 22+ | Listes avec produits intégrés |
| `utilisateurs` | Referencing | 20+ | Données des utilisateurs |
| `produits` | Referencing | 22+ | Catalogue des articles |
| `categories` | Referencing | 15+ | Classifications |
| `magasins` | Referencing | 20+ | Points de vente |
| `listes_ref` | Referencing | 22+ | Listes avec références ObjectId |

---

## 4. Récapitulatif des requêtes

### 4.1 Requêtes `find` (10 requêtes)

```js
// 1. Listes hebdomadaires
db.listes_embedding.find({ type: "hebdomadaire" });

// 2. Listes avec coût > 50 DT
db.listes_embedding.find({ cout_total: { $gt: 50 } });

// 3. Listes en cours
db.listes_embedding.find({ statut: "en_cours" });

// 4. Listes avec produits urgents
db.listes_embedding.find({ "produits.urgent": true });

// 5. Listes instantanées terminées (projection)
db.listes_embedding.find(
  { type: "instantanee", statut: "termine" },
  { titre: 1, cout_total: 1, _id: 0 }
);

// 6. Produits disponibles (catégorie Produits laitiers)
db.produits.find({ categorie_id: ObjectId("..."), disponible: true });

// 7. Listes créées en janvier 2025
db.listes_embedding.find({
  date_creation: { $gte: ISODate("2025-01-01"), $lt: ISODate("2025-02-01") }
});

// 8. Supermarchés avec note >= 4
db.magasins.find({ type: "supermarché", note_moyenne: { $gte: 4 } });

// 9. Listes avec produits de catégorie Viandes
db.listes_embedding.find({ "produits.categorie": "Viandes" });

// 10. Utilisateurs actifs, triés par nom
db.utilisateurs.find({ actif: true }).sort({ nom: 1 });
```

### 4.2 Requêtes `$exists` (2 requêtes)

```js
// Listes ayant un champ date_cible
db.listes_embedding.find({ date_cible: { $exists: true } });

// Produits sans marque renseignée
db.produits.find({ marque: { $exists: false } });
```

### 4.3 Requêtes `countDocuments` (2 requêtes)

```js
db.listes_embedding.countDocuments({ type: "hebdomadaire" });
db.produits.countDocuments({ disponible: true });
```

### 4.4 Requêtes `update` (2 requêtes)

```js
// Marquer tous les produits d'une liste comme achetés
db.listes_embedding.updateOne(
  { _id: ObjectId("...") },
  { $set: { "produits.$[].achete": true, statut: "termine" } }
);

// Mettre à jour le prix d'un produit
db.produits.updateOne(
  { nom: "Saumon frais" },
  { $set: { prix_moyen: 13.90 }, $currentDate: { derniere_modification: true } }
);
```

### 4.5 Agrégations `$lookup` (2 requêtes)

```js
// Listes avec informations utilisateur
db.listes_ref.aggregate([
  { $lookup: { from: "utilisateurs", localField: "utilisateur_id", foreignField: "_id", as: "info_utilisateur" } },
  { $unwind: "$info_utilisateur" },
  { $project: { titre: 1, type: 1, "info_utilisateur.nom": 1, "info_utilisateur.email": 1 } }
]);

// Produits avec leur catégorie
db.produits.aggregate([
  { $lookup: { from: "categories", localField: "categorie_id", foreignField: "_id", as: "categorie_info" } },
  { $unwind: "$categorie_info" },
  { $sort: { "categorie_info.nom": 1 } }
]);
```

### 4.6 MapReduce (1 requête)

```js
db.listes_embedding.mapReduce(
  function() { emit({ type: this.type, utilisateur_id: this.utilisateur_id.toString() }, { cout: this.cout_total, nombre: 1 }); },
  function(key, values) {
    var r = { cout: 0, nombre: 0 };
    values.forEach(v => { r.cout += v.cout; r.nombre += v.nombre; });
    return r;
  },
  { out: "resultat_mapreduce_couts", finalize: function(key, val) { val.cout_moyen = val.cout / val.nombre; return val; } }
);
```

---

## 5. Architecture Angular + MongoDB

MongoDB ne se connecte **pas directement** à Angular. Il faut passer par un **backend (API REST)** qui fait l'intermédiaire.

```
┌─────────────────────┐         ┌──────────────────────┐         ┌────────────────┐
│   Angular (Front)   │ ──HTTP──▶   Node.js / Express   │──Mongoose──▶   MongoDB     │
│   (port 4200)       │ ◀──JSON──  (API REST, port 3000) │         │ (port 27017)   │
└─────────────────────┘         └──────────────────────┘         └────────────────┘
```

### Stack recommandée

| Couche | Technologie |
|---|---|
| **Frontend** | Angular 17+ |
| **Backend** | Node.js + Express.js |
| **ODM** | Mongoose (ou Driver MongoDB natif) |
| **Base de données** | MongoDB 7+ (local ou Atlas) |
| **Communication** | HTTP REST (JSON) |

---

## 6. Mise en place du backend (Node.js / Express)

### 6.1 Initialisation

```bash
mkdir backend && cd backend
npm init -y
npm install express mongoose cors dotenv
npm install -D nodemon
```

### 6.2 Structure du backend

```
backend/
├── server.js               # Point d'entrée
├── .env                    # Variables d'environnement
├── config/
│   └── database.js         # Connexion MongoDB
├── models/
│   ├── Liste.js            # Schéma Mongoose
│   ├── Produit.js
│   ├── Utilisateur.js
│   ├── Categorie.js
│   └── Magasin.js
└── routes/
    ├── listes.routes.js    # Routes CRUD
    ├── produits.routes.js
    └── utilisateurs.routes.js
```

### 6.3 Fichier `.env`

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/gestion_courses
```

### 6.4 Connexion MongoDB (`config/database.js`)

```js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connecté');
  } catch (err) {
    console.error('❌ Erreur connexion MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### 6.5 Modèle Mongoose — Liste (`models/Liste.js`)

```js
const mongoose = require('mongoose');

const ligneCommandeSchema = new mongoose.Schema({
  nom: String,
  quantite: Number,
  unite: String,
  prix_unitaire: Number,
  categorie: String,
  achete: { type: Boolean, default: false },
  urgent: { type: Boolean, default: false }
});

const listeSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  type: { type: String, enum: ['hebdomadaire', 'journaliere', 'instantanee'], required: true },
  utilisateur_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur' },
  date_creation: { type: Date, default: Date.now },
  statut: { type: String, enum: ['planifie', 'en_cours', 'termine'], default: 'planifie' },
  cout_total: { type: Number, default: 0 },
  produits: [ligneCommandeSchema]   // EMBEDDING
});

module.exports = mongoose.model('Liste', listeSchema, 'listes_embedding');
```

### 6.6 Routes Express (`routes/listes.routes.js`)

```js
const express = require('express');
const router = express.Router();
const Liste = require('../models/Liste');

// GET toutes les listes
router.get('/', async (req, res) => {
  const listes = await Liste.find();
  res.json(listes);
});

// GET listes par type
router.get('/type/:type', async (req, res) => {
  const listes = await Liste.find({ type: req.params.type });
  res.json(listes);
});

// GET une liste par ID
router.get('/:id', async (req, res) => {
  const liste = await Liste.findById(req.params.id);
  res.json(liste);
});

// POST créer une liste
router.post('/', async (req, res) => {
  const liste = new Liste(req.body);
  await liste.save();
  res.status(201).json(liste);
});

// PUT mettre à jour une liste
router.put('/:id', async (req, res) => {
  const liste = await Liste.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(liste);
});

// DELETE supprimer une liste
router.delete('/:id', async (req, res) => {
  await Liste.findByIdAndDelete(req.params.id);
  res.json({ message: 'Liste supprimée' });
});

module.exports = router;
```

### 6.7 Serveur principal (`server.js`)

```js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

// Connexion DB
connectDB();

// Routes
app.use('/api/listes', require('./routes/listes.routes'));
app.use('/api/produits', require('./routes/produits.routes'));
app.use('/api/utilisateurs', require('./routes/utilisateurs.routes'));

app.listen(process.env.PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${process.env.PORT}`);
});
```

---

## 7. Structure du projet Angular

### 7.1 Création du projet

```bash
ng new gestion-courses-app --routing --style=scss
cd gestion-courses-app
ng serve  # → http://localhost:4200
```

### 7.2 Structure recommandée

```
src/app/
├── core/
│   ├── models/
│   │   ├── liste.model.ts
│   │   ├── produit.model.ts
│   │   └── utilisateur.model.ts
│   └── services/
│       ├── liste.service.ts
│       ├── produit.service.ts
│       └── utilisateur.service.ts
├── features/
│   ├── listes/
│   │   ├── liste-list/         # Composant liste des listes
│   │   ├── liste-detail/       # Composant détail d'une liste
│   │   └── liste-form/         # Formulaire ajout/modification
│   ├── produits/
│   └── dashboard/
└── shared/
    └── components/             # Composants réutilisables
```

---

## 8. Connexion Angular ↔ MongoDB via API REST

### 8.1 Configurer `HttpClientModule` (`app.config.ts`)

```ts
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()   // ← INDISPENSABLE
  ]
};
```

### 8.2 Modèle TypeScript (`core/models/liste.model.ts`)

```ts
export interface LigneCommande {
  nom: string;
  quantite: number;
  unite: string;
  prix_unitaire: number;
  categorie: string;
  achete: boolean;
  urgent: boolean;
}

export interface Liste {
  _id?: string;
  titre: string;
  type: 'hebdomadaire' | 'journaliere' | 'instantanee';
  utilisateur_id: string;
  date_creation?: Date;
  statut: 'planifie' | 'en_cours' | 'termine';
  cout_total: number;
  produits: LigneCommande[];
}
```

### 8.3 Service Angular (`core/services/liste.service.ts`)

```ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Liste } from '../models/liste.model';

@Injectable({ providedIn: 'root' })
export class ListeService {
  private apiUrl = 'http://localhost:3000/api/listes';

  constructor(private http: HttpClient) {}

  // GET toutes les listes
  getListes(): Observable<Liste[]> {
    return this.http.get<Liste[]>(this.apiUrl);
  }

  // GET listes par type
  getListesByType(type: string): Observable<Liste[]> {
    return this.http.get<Liste[]>(`${this.apiUrl}/type/${type}`);
  }

  // GET une liste
  getListe(id: string): Observable<Liste> {
    return this.http.get<Liste>(`${this.apiUrl}/${id}`);
  }

  // POST créer une liste
  createListe(liste: Liste): Observable<Liste> {
    return this.http.post<Liste>(this.apiUrl, liste);
  }

  // PUT mettre à jour
  updateListe(id: string, liste: Partial<Liste>): Observable<Liste> {
    return this.http.put<Liste>(`${this.apiUrl}/${id}`, liste);
  }

  // DELETE supprimer
  deleteListe(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

---

## 9. Exemples de code Angular

### 9.1 Composant — Liste des courses

```ts
// features/listes/liste-list/liste-list.component.ts
import { Component, OnInit } from '@angular/core';
import { ListeService } from '../../../core/services/liste.service';
import { Liste } from '../../../core/models/liste.model';

@Component({
  selector: 'app-liste-list',
  templateUrl: './liste-list.component.html'
})
export class ListeListComponent implements OnInit {
  listes: Liste[] = [];
  filtreType: string = 'all';

  constructor(private listeService: ListeService) {}

  ngOnInit(): void {
    this.chargerListes();
  }

  chargerListes(): void {
    if (this.filtreType === 'all') {
      this.listeService.getListes().subscribe(data => this.listes = data);
    } else {
      this.listeService.getListesByType(this.filtreType).subscribe(data => this.listes = data);
    }
  }

  supprimerListe(id: string): void {
    this.listeService.deleteListe(id).subscribe(() => {
      this.listes = this.listes.filter(l => l._id !== id);
    });
  }

  marquerTermine(liste: Liste): void {
    this.listeService.updateListe(liste._id!, { statut: 'termine' }).subscribe(updated => {
      const index = this.listes.findIndex(l => l._id === liste._id);
      this.listes[index] = updated;
    });
  }
}
```

### 9.2 Template HTML

```html
<!-- features/listes/liste-list/liste-list.component.html -->
<div class="listes-container">
  <h2>Mes Listes de Courses</h2>

  <!-- Filtre par type -->
  <div class="filtres">
    <button (click)="filtreType='all'; chargerListes()">Toutes</button>
    <button (click)="filtreType='hebdomadaire'; chargerListes()">Hebdomadaires</button>
    <button (click)="filtreType='journaliere'; chargerListes()">Journalières</button>
    <button (click)="filtreType='instantanee'; chargerListes()">Instantanées</button>
  </div>

  <!-- Affichage des listes -->
  <div class="liste-card" *ngFor="let liste of listes">
    <h3>{{ liste.titre }}</h3>
    <span class="badge badge-{{ liste.type }}">{{ liste.type }}</span>
    <span class="badge badge-{{ liste.statut }}">{{ liste.statut }}</span>
    <p>💰 Coût total : <strong>{{ liste.cout_total | currency:'TND' }}</strong></p>
    <p>🛒 {{ liste.produits.length }} produits</p>
    <div class="actions">
      <button (click)="marquerTermine(liste)">✅ Terminer</button>
      <button (click)="supprimerListe(liste._id!)">🗑️ Supprimer</button>
    </div>
  </div>
</div>
```

### 9.3 Lancer les deux serveurs

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend Angular
cd gestion-courses-app && ng serve
```

---

## 10. Checklist des livrables

| Livrable | Statut | Fichier |
|---|---|---|
| Diagramme de classes UML | ✅ | Rapport PDF (Chap. 2) |
| Relation One-to-Many | ✅ | Utilisateur → Liste, Catégorie → Produit |
| Relation Many-to-Many | ✅ | Produit ↔ Magasin |
| Embedding (documents intégrés) | ✅ | `listes_embedding` |
| Referencing (ObjectId) | ✅ | `produits`, `listes_ref`, etc. |
| 20+ documents par collection | ✅ | `mongodb_script.js` |
| 10 requêtes `find` | ✅ | `mongodb_queries.js` |
| 2 requêtes `$exists` | ✅ | `mongodb_queries.js` |
| 2 requêtes `countDocuments` | ✅ | `mongodb_queries.js` |
| 2 requêtes `update` | ✅ | `mongodb_queries.js` |
| 2 agrégations `$lookup` | ✅ | `mongodb_queries.js` |
| 1 requête MapReduce | ✅ | `mongodb_queries.js` |
| Fichier requêtes `.js` | ✅ | `mongodb_queries.js` |
| Script MongoDB complet | ✅ | `mongodb_script.js` |
| Rapport PDF/Word | ✅ | `cahier_de_charge_projet.pdf` |

---

## 💡 Conseils pour la soutenance

1. **Lancer MongoDB en local** : `mongod --dbpath /data/db`
2. **Importer les données** : `mongosh gestion_courses < mongodb_script.js`
3. **Démarrer le backend** : `node server.js` (port 3000)
4. **Démarrer Angular** : `ng serve` (port 4200)
5. **Tester l'API** avec Postman avant la démo Angular

> 💬 **Note :** Pour la connexion à MongoDB Atlas (cloud), remplacer `MONGODB_URI` dans `.env` par l'URI Atlas du type `mongodb+srv://user:password@cluster.mongodb.net/gestion_courses`
