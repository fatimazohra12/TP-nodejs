// Erreurs métier.
// Les services les lèvent sans rien savoir de HTTP : ils disent « ruche introuvable »
// ou « données invalides », pas « 404 » ou « 400 ».
// C'est le contrôleur qui les traduit en codes de statut (voir utils/problem.js).

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}
