// Configuration de l'application, lue à un seul endroit depuis les variables d'environnement.
// En développement, elles viennent du fichier .env (chargé par node --env-file=.env).
// En production, elles sont fournies par l'environnement d'exécution (Docker, serveur…).
// Le reste du code importe config et ne lit jamais process.env directement.

export const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  // Choix du stockage : "postgres" (par défaut) ou "memory" (tableaux du jour 1).
  storage: process.env.STORAGE || "postgres",
  // Connexion à PostgreSQL. Aucune valeur par défaut pour le mot de passe.
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    poolMax: Number(process.env.DB_POOL_MAX || 10),
  },
};

// Une configuration invalide doit arrêter l'application au démarrage,
// plutôt que de provoquer une erreur incompréhensible plus tard.
if (!Number.isInteger(config.port)) {
  throw new Error(`PORT doit être un nombre entier (valeur reçue : ${process.env.PORT}).`);
}

if (!["postgres", "memory"].includes(config.storage)) {
  throw new Error(`STORAGE doit valoir "postgres" ou "memory" (valeur reçue : ${config.storage}).`);
}

if (config.storage === "postgres" && !config.db.password) {
  throw new Error("DB_PASSWORD est obligatoire quand STORAGE=postgres.");
}
