# Gestion intelligente des courses

Application full-stack de gestion de listes de courses avec MongoDB, Node.js/Express, et Angular.

## Architecture

```
mongodb:7  <-->  backend (Node.js/Express)  <-->  frontend (Angular 19)
```

| Tier     | Technologie                     |
|----------|---------------------------------|
| Database | MongoDB 7 (Embedding + Ref)     |
| Backend  | Node.js, Express, Mongoose, JWT |
| Frontend | Angular 19, SCSS, TypeScript    |
| Docker   | Docker Compose 3 services       |

## Démarrage rapide (Docker)

```bash
docker compose up -d --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:4200        |
| Backend  | http://localhost:3000/api    |
| MongoDB  | mongodb://localhost:27017    |

## Développement local

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```

## Endpoints API

| Méthode | Endpoint               | Auth     |
|---------|------------------------|----------|
| POST    | `/api/auth/login`      | Non      |
| POST    | `/api/auth/register`   | Non      |
| CRUD    | `/api/listes`          | JWT      |
| CRUD    | `/api/produits`        | JWT+Admin|
| CRUD    | `/api/categories`      | JWT+Admin|
| GET     | `/api/utilisateurs`    | JWT+Admin|
| GET     | `/api/magasins`        | JWT+Admin|

## Modélisation MongoDB

- **Embedding** : `listes_embedding` — produits embarqués dans chaque liste
- **Referencing** : `produits`, `categories`, `magasins` — relations via ObjectId

Les données de démonstration sont seedées automatiquement au premier démarrage via `mongodb_script.js`.

## Projet académique

École Polytechnique de Sousse — 4INF DS Gr3 — Fondements de Big Data — A.U 2025-2026
