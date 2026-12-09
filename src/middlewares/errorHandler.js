// Intergiciel d'erreur central : toutes les erreurs de l'API passent par ici.
// Avec Express 5, une promesse rejetée dans une route y arrive toute seule.

import { AppError } from "../errors.js";
import { sendProblem } from "../utils/problem.js";

// Codes PostgreSQL dus à une donnée refusée par la base :
// 23503 clé étrangère, 23514 contrainte CHECK, 22P02 format de valeur invalide.
const PG_INVALID_DATA = ["23503", "23514", "22P02"];

// Route inexistante : réponse au même format que les autres erreurs.
export function notFoundHandler(req, res) {
  sendProblem(res, 404, `La route ${req.method} ${req.path} n'existe pas.`);
}

// Les quatre paramètres sont obligatoires : c'est ainsi qu'Express reconnaît
// un intergiciel d'erreur.
export function errorHandler(err, req, res, next) {
  // Réponse déjà commencée : on laisse Express fermer la connexion.
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    // Journal des requêtes interdites : chaque refus laisse une trace dans le terminal.
    if (err.status === 401 || err.status === 403) {
      console.warn(`[accès refusé] ${err.status} ${req.method} ${req.originalUrl} ip=${req.ip} utilisateur=${req.user?.id ?? "-"}`);
    }
    if (err.status === 401) {
      res.set("WWW-Authenticate", 'Bearer realm="queenbee"'); // schéma attendu (RFC 6750)
    }
    return sendProblem(res, err.status, err.message);
  }
  if (err.type === "entity.parse.failed") {
    return sendProblem(res, 400, "Le corps de la requête n'est pas un JSON valide.");
  }
  if (err.type === "entity.too.large") {
    return sendProblem(res, 413, "Le corps de la requête dépasse 1 Mo.");
  }

  // Le message d'une erreur PostgreSQL ne va jamais dans la réponse :
  // il cite des tables et des contraintes.
  if (err.code === "23505") {
    return sendProblem(res, 409, "Cette ressource existe déjà.");
  }
  if (PG_INVALID_DATA.includes(err.code)) {
    return sendProblem(res, 400, "Les données envoyées sont invalides.");
  }

  // Erreur inattendue : le détail reste dans le terminal du serveur.
  console.error(err);
  return sendProblem(res, 500, "Une erreur interne est survenue.");
}
