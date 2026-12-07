// Règles métier des mesures.

import { ValidationError } from "../errors.js";

// Plages physiquement plausibles de chaque valeur d'une trame (§ 6.5 du cahier des charges).
// Une valeur hors plage signale un capteur défaillant ou une donnée falsifiée (UC-CY02).
const RANGES = {
  position_lat: [-90, 90],
  position_lon: [-180, 180],
  weight_kg: [0, 150],
  temp_internal_c: [-10, 60],
  temp_external_c: [-20, 60],
  humidity_pct: [0, 100],
  acoustic_activity_score: [0, 1],
  battery_pct: [0, 100],
};

// Vérifie une trame. Renvoie un message d'erreur, ou null si tout est correct.
// Au jour 2, un schéma Joi remplacera l'essentiel de ces vérifications manuelles.
function validateMeasure(body, hiveId) {
  // 1. Champs obligatoires : un champ absent vaut undefined, pas une chaîne vide.
  if (body.timestamp === undefined || body.weight_kg === undefined) {
    return "Les champs timestamp et weight_kg sont obligatoires.";
  }

  // 2. S'il est présent, hive_id désigne la ruche du chemin.
  if (body.hive_id !== undefined && body.hive_id !== hiveId) {
    return `Le hive_id du corps (${body.hive_id}) ne correspond pas à la ruche ${hiveId}.`;
  }

  // 3. Le timestamp est une date lisible. On exige une chaîne : Date.parse(0) serait
  // interprété comme l'an 2000.
  if (typeof body.timestamp !== "string" || Number.isNaN(Date.parse(body.timestamp))) {
    return "Le champ timestamp doit être une date ISO 8601.";
  }

  // 4. Chaque valeur présente est un nombre dans sa plage physique.
  // Le typeof est indispensable : "abc" < 0 et "abc" > 150 sont tous les deux faux,
  // une simple comparaison laisserait donc passer une chaîne.
  for (const [field, [min, max]] of Object.entries(RANGES)) {
    const value = body[field];
    if (value === undefined || value === null) {
      continue; // champ facultatif absent (weight_kg a déjà été vérifié)
    }
    if (typeof value !== "number" || value < min || value > max) {
      return `Le champ ${field} doit être un nombre compris entre ${min} et ${max}.`;
    }
  }

  return null;
}

export function createMeasuresService({ hivesService, measuresRepository }) {
  return {
    async listMeasures(hiveId, { limit, offset }) {
      // Lève une NotFoundError si la ruche n'existe pas.
      const hive = await hivesService.getHive(hiveId);
      const items = await measuresRepository.findByHive(hive.id, { limit, offset });

      // L'enveloppe { items, limit, offset } permettra d'ajouter un curseur au jour 3
      // sans casser les clients existants.
      return { items, limit, offset };
    },

    async addMeasure(hiveId, body) {
      const hive = await hivesService.getHive(hiveId);

      const error = validateMeasure(body, hive.id);
      if (error) {
        throw new ValidationError(error);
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
