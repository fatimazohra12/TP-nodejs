// Erreurs typées de l'application.
// La classe mère porte le code HTTP, chaque sous-classe nomme un cas.
// L'intergiciel d'erreur central (middlewares/errorHandler.js) les transforme en réponses.

export class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.name = this.constructor.name; // « NotFoundError », « ValidationError »…
    this.status = status;
  }
}

export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}
