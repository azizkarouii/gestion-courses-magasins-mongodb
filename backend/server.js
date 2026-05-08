require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");

const app = express();
const PORT = process.env.PORT || 3000;
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:4200";

app.use(
  cors({
    origin: corsOrigin,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "gestion-courses-backend" });
});
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/listes", require("./routes/listes.routes"));
app.use("/api/produits", require("./routes/produits.routes"));
app.use("/api/utilisateurs", require("./routes/utilisateurs.routes"));
app.use("/api/categories", require("./routes/categories.routes"));
app.use("/api/magasins", require("./routes/magasins.routes"));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
});
