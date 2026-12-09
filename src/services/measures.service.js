// Règles métier des mesures.

import { ValidationError } from "../errors.js";

export function createMeasuresService({ hivesService, measuresRepository }) {
  return {
    async listMeasures(user, hiveId, { limit, offset }) {
      // Lève une NotFoundError si la ruche n'existe pas, ForbiddenError si hors droits.
      const hive = await hivesService.getHive(user, hiveId);
      const items = await measuresRepository.findByHive(hive.id, { limit, offset });

      // L'enveloppe { items, limit, offset } permettra d'ajouter un curseur au jour 3
      // sans casser les clients existants.
      return { items, limit, offset };
    },

    async addMeasure(user, hiveId, body) {
      const hive = await hivesService.getHive(user, hiveId);

      // Les champs, types et plages sont déjà vérifiés par measureSchema.
      // Reste la règle qui a besoin de la ruche.
      if (body.hive_id !== undefined && body.hive_id !== hive.id) {
        throw new ValidationError(`Le hive_id du corps (${body.hive_id}) ne correspond pas à la ruche ${hive.id}.`);
      }

      // Le timestamp est celui de la trame : l'instant où le capteur a pris la mesure,
      // et non l'instant de réception.
      // « ?? null » : un champ facultatif absent vaut null, comme une colonne vide en base.
      const measure = {
        hive_id: hive.id,
        site_id: hive.site_id,
        timestamp: body.timestamp,
        position_lat: body.position_lat ?? null,
        position_lon: body.position_lon ?? null,
        weight_kg: body.weight_kg,
        temp_internal_c: body.temp_internal_c ?? null,
        temp_external_c: body.temp_external_c ?? null,
        humidity_pct: body.humidity_pct ?? null,
        acoustic_activity_score: body.acoustic_activity_score ?? null,
        battery_pct: body.battery_pct ?? null,
      };

      return measuresRepository.add(measure);
    },
  };
}
