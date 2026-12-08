// Messages d'erreur de Joi traduits en français.
// {{#label}} est le nom du champ, {{#limit}} la borne déclarée dans le schéma.

export const MESSAGES = {
  "any.required": "{{#label}} est obligatoire.",
  "any.only": "{{#label}} doit être l'une des valeurs suivantes : {{#valids}}.",
  "any.unknown": "{{#label}} n'est pas un champ autorisé.",

  "object.base": "{{#label}} doit être un objet JSON.",
  "object.unknown": "{{#label}} n'est pas un champ autorisé.",

  "string.base": "{{#label}} doit être un texte.",
  "string.empty": "{{#label}} ne peut pas être vide.",
  "string.max": "{{#label}} ne doit pas dépasser {{#limit}} caractères.",
  "string.guid": "{{#label}} doit être un UUID.",

  "number.base": "{{#label}} doit être un nombre.",
  "number.integer": "{{#label}} doit être un nombre entier.",
  "number.min": "{{#label}} doit être supérieur ou égal à {{#limit}}.",
  "number.max": "{{#label}} doit être inférieur ou égal à {{#limit}}.",
  "number.infinity": "{{#label}} doit être un nombre fini.",
  "number.unsafe": "{{#label}} doit être un nombre représentable sans perte de précision.",

  "boolean.base": "{{#label}} doit être un booléen.",

  "date.base": "{{#label}} doit être une date.",
  "date.format": "{{#label}} doit être une date au format ISO 8601.",
  "date.max": "{{#label}} doit être antérieur ou égal à {{#limit}}.",
};
