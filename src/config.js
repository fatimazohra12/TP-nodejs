// Configuration de l'application, lue à un seul endroit depuis les variables d'environnement.
// En développement, elles viennent du fichier .env (chargé par node --env-file=.env).
// En production, elles sont fournies par l'environnement d'exécution (Docker, serveur…).
// Le reste du code importe config et ne lit jamais process.env directement.

export const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  // Connexion à PostgreSQL. Aucune valeur par défaut pour le mot de passe.
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    poolMax: Number(process.env.DB_POOL_MAX || 10),
  },
  // Authentification JWT : deux secrets distincts, un par type de jeton.
  auth: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessTtl: process.env.JWT_ACCESS_TTL || "15m",
    refreshTtl: process.env.JWT_REFRESH_TTL || "7d",
    maxFailedLogins: 5,
    lockMinutes: 15,
  },
};

// Une configuration invalide doit arrêter l'application au démarrage,
// plutôt que de provoquer une erreur incompréhensible plus tard.
if (!Number.isInteger(config.port)) {
  throw new Error(`PORT doit être un nombre entier (valeur reçue : ${process.env.PORT}).`);
}

if (!config.db.password) {
  throw new Error("DB_PASSWORD est obligatoire.");
}

if (!config.auth.accessSecret || !config.auth.refreshSecret) {
  throw new Error("JWT_ACCESS_SECRET et JWT_REFRESH_SECRET sont obligatoires (voir .env-example).");
}

if (config.auth.accessSecret === config.auth.refreshSecret) {
  throw new Error("JWT_ACCESS_SECRET et JWT_REFRESH_SECRET doivent être différents.");
}
