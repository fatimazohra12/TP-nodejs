// Erreurs au format RFC 9457 (Problem Details for HTTP APIs).

// Avec le type « about:blank », le titre ne dépend que du code HTTP :
// toutes les erreurs 404 ont le même titre, seul le champ detail change.
const TITLES = {
  400: "Requête invalide",
  401: "Authentification requise",
  403: "Accès refusé",
  404: "Ressource introuvable",
  409: "Conflit",
  413: "Contenu trop volumineux",
  500: "Erreur interne",
};

// Envoie une erreur avec l'en-tête Content-Type: application/problem+json.
// res.json() conserve ce Content-Type, défini juste avant par res.type().
export function sendProblem(res, status, detail) {
  return res
    .status(status)
    .type("application/problem+json")
    .json({ type: "about:blank", title: TITLES[status], status, detail });
}
