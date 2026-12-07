// Erreurs au format RFC 9457 (Problem Details for HTTP APIs).

import { NotFoundError, ValidationError } from "../errors.js";

// Avec le type « about:blank », le titre ne dépend que du code HTTP :
// toutes les erreurs 404 ont le même titre, seul le champ detail change.
const TITLES = {
  400: "Requête invalide",
  404: "Ressource introuvable",
};

// Envoie une erreur avec l'en-tête Content-Type: application/problem+json.
// res.json() conserve ce Content-Type, défini juste avant par res.type().
export function sendProblem(res, status, detail) {
  return res
    .status(status)
    .type("application/problem+json")
    .json({ type: "about:blank", title: TITLES[status], status, detail });
}

// Traduit une erreur métier, levée par un service, en réponse HTTP.
// Une erreur inattendue (un bug) est relancée : Express la transforme en erreur 500.
// Au jour 2, cette traduction sera faite une seule fois, par un intergiciel d'erreur central.
export function sendError(res, err) {
  if (err instanceof NotFoundError) {
    return sendProblem(res, 404, err.message);
  }
  if (err instanceof ValidationError) {
    return sendProblem(res, 400, err.message);
  }
  throw err;
}
