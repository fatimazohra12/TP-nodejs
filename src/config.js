// Configuration de l'application, lue à un seul endroit depuis les variables d'environnement.
// En développement, elles viennent du fichier .env (chargé par node --env-file=.env).
// En production, elles sont fournies par l'environnement d'exécution (Docker, serveur…).
// Le reste du code importe config et ne lit jamais process.env directement.

export const config = {
  env: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
};

// Une configuration invalide doit arrêter l'application au démarrage,
// plutôt que de provoquer une erreur incompréhensible plus tard.
if (!Number.isInteger(config.port)) {
  throw new Error(`PORT doit être un nombre entier (valeur reçue : ${process.env.PORT}).`);
}
