// Règles métier des inspections : écriture directe (une par une) et synchronisation
// par lot (TP 8), idempotente et verrouillée par version.

import { AppError, ConflictError, ValidationError } from "../errors.js";

export function createInspectionsService({ hivesService, inspectionsRepository }) {
  // L'auteur vient toujours du jeton d'authentification, jamais du corps envoyé.
  function toInspection(user, hive, data) {
    return {
      id: data.id,
      hive_id: hive.id,
      author_id: user.id,
      inspected_at: data.inspected_at,
      colony_status: data.colony_status,
      queen_present: data.queen_present ?? null,
      observations: data.observations ?? null,
    };
  }

  // Traite UNE inspection du lot, sans jamais lever d'erreur métier : un élément
  // refusé devient un résultat "rejected", pour ne pas bloquer les autres.
  async function syncOne(user, item) {
    try {
      const hive = await hivesService.getHive(user, item.hive_id);
      const inspection = toInspection(user, hive, item);

      if (item.version === undefined) {
        // Nouvelle inspection, saisie hors connexion.
        const { inspection: stored, created } = await inspectionsRepository.insertIfAbsent(inspection);
        if (created) {
          return { id: item.id, status: "created", version: stored.version };
        }
        if (stored.hive_id !== hive.id) {
          return {
            id: item.id,
            status: "rejected",
            detail: "Cet identifiant est déjà utilisé par une inspection d'une autre ruche.",
          };
        }
        return { id: item.id, status: "unchanged", version: stored.version };
      }

      // Une version est donnée : modification. Règle retenue : le serveur l'emporte.
      const updated = await inspectionsRepository.updateIfVersion(inspection, item.version);
      if (updated) {
        return { id: item.id, status: "updated", version: updated.version };
      }

      const current = await inspectionsRepository.findById(item.id);
      if (!current || current.hive_id !== hive.id) {
        return {
          id: item.id,
          status: "rejected",
          detail: "Inspection inconnue pour cette ruche : envoyez-la sans version pour la créer.",
        };
      }
      return {
        id: item.id,
        status: "conflict",
        detail: `L'inspection a été modifiée entre-temps : version ${current.version} sur le serveur, ${item.version} sur l'appareil.`,
        current,
      };
    } catch (err) {
      if (err instanceof AppError) {
        return { id: item.id, status: "rejected", detail: err.message };
      }
      throw err; // toute autre erreur est un bug
    }
  }

  return {
    async listInspections(user, hiveId) {
      const hive = await hivesService.getHive(user, hiveId);
      return inspectionsRepository.findByHive(hive.id);
    },

    // Envoi direct d'une inspection (POST /:id/inspections) : rejouable depuis le TP 8,
    // elle aussi, via insertIfAbsent.
    async addInspection(user, hiveId, body) {
      const hive = await hivesService.getHive(user, hiveId);

      if (body.hive_id !== undefined && body.hive_id !== hive.id) {
        throw new ValidationError(`Le hive_id du corps (${body.hive_id}) ne correspond pas à la ruche ${hive.id}.`);
      }

      const inspection = toInspection(user, hive, body);
      const result = await inspectionsRepository.insertIfAbsent(inspection);
      if (!result.created && result.inspection.hive_id !== hive.id) {
        throw new ConflictError(`L'identifiant ${body.id} est déjà utilisé par une inspection d'une autre ruche.`);
      }
      return result; // { inspection, created }
    },

    // POST /api/inspections/sync : traite chaque inspection du lot indépendamment.
    async syncInspections(user, items) {
      const results = [];
      for (const item of items) {
        results.push(await syncOne(user, item));
      }
      const summary = { created: 0, unchanged: 0, updated: 0, conflict: 0, rejected: 0 };
      for (const result of results) {
        summary[result.status] += 1;
      }
      return { summary, results };
    },
  };
}
