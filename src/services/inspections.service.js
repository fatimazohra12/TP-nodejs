// Règles métier des inspections.

import { ValidationError } from "../errors.js";

const COLONY_STATUSES = ["forte", "normale", "faible", "morte"];

// UUID : 5 groupes de 8, 4, 4, 4 et 12 caractères hexadécimaux.
// Le 1er caractère du 3e groupe est la version (1 à 8), celui du 4e groupe la variante (8, 9, a ou b).
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Vérifie le corps d'une inspection, dans l'ordre du contrat.
// Renvoie un message d'erreur, ou null si tout est correct.
function validateInspection(body, hiveId) {
  // 1. Champs obligatoires
  if (body.id === undefined || body.inspected_at === undefined || body.colony_status === undefined) {
    return "Les champs id, inspected_at et colony_status sont obligatoires.";
  }

  // 2. L'identifiant est un UUID, généré par l'application mobile
  if (typeof body.id !== "string" || !UUID_REGEX.test(body.id)) {
    return "Le champ id doit être un UUID.";
  }

  // 3. La date est lisible et n'est pas dans le futur
  const inspectedAt = typeof body.inspected_at === "string" ? Date.parse(body.inspected_at) : NaN;
  if (Number.isNaN(inspectedAt)) {
    return "Le champ inspected_at doit être une date ISO 8601.";
  }
  if (inspectedAt > Date.now()) {
    return "Le champ inspected_at ne peut pas être dans le futur.";
  }

  // 4. L'état de la colonie appartient à la liste autorisée
  if (!COLONY_STATUSES.includes(body.colony_status)) {
    return "colony_status doit valoir forte, normale, faible ou morte.";
  }

  // 5. S'il est présent, hive_id désigne la ruche du chemin
  if (body.hive_id !== undefined && body.hive_id !== hiveId) {
    return `Le hive_id du corps (${body.hive_id}) ne correspond pas à la ruche ${hiveId}.`;
  }

  return null;
}

export function createInspectionsService({ hivesService, inspectionsRepository }) {
  return {
    async listInspections(hiveId) {
      const hive = await hivesService.getHive(hiveId);
      return inspectionsRepository.findByHive(hive.id);
    },

    async addInspection(hiveId, body) {
      const hive = await hivesService.getHive(hiveId);

      const error = validateInspection(body, hive.id);
      if (error) {
        throw new ValidationError(error);
      }

      // L'auteur n'est jamais lu dans le corps : par la suite, il viendra du jeton d'authentification.
      // created_at est l'heure d'arrivée sur le serveur : ici, new Date() est le bon choix.
      const inspection = {
        id: body.id,
        hive_id: hive.id,
        inspected_at: body.inspected_at,
        colony_status: body.colony_status,
        queen_present: body.queen_present ?? null,
        observations: body.observations ?? null,
        created_at: new Date().toISOString(),
      };

      // Volontairement, rien n'empêche d'enregistrer deux fois la même inspection :
      // c'est la question ouverte du contrat, traitée par la suite avec l'idempotence.
      return inspectionsRepository.add(inspection);
    },
  };
}
