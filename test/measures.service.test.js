// Tests du service des mesures, avec le lanceur de tests intégré à Node.js.
// Lancement : node --test (ou npm test)
//
// Le service est testé seul : pas de serveur HTTP, pas de vraies données.
// On lui injecte de faux objets qui ont les mêmes méthodes que les vrais.
// C'est la preuve concrète de l'intérêt de l'injection de dépendances : si le service
// importait lui-même son repository, on ne pourrait pas le remplacer ici.

import { test } from "node:test";
import assert from "node:assert/strict";

import { createMeasuresService } from "../src/services/measures.service.js";
import { NotFoundError, ValidationError } from "../src/errors.js";

// Depuis le TP 7, chaque méthode de service reçoit l'utilisateur en premier paramètre.
const admin = { id: "u-admin", role: "admin", site_id: null };

// Faux service des ruches : une seule ruche existe.
const fakeHivesService = {
  async getHive(user, id) {
    if (id !== "SN-CASA-001") {
      throw new NotFoundError(`Aucune ruche ne porte l'identifiant ${id}.`);
    }
    return { id: "SN-CASA-001", site_id: "SN-CASA", owner_id: "u-api1" };
  },
};

// Faux repository des mesures : imite ON CONFLICT DO NOTHING (hive_id, timestamp).
function createFakeMeasuresRepository() {
  const added = [];
  return {
    added,
    async add(measure) {
      const existing = added.find((m) => m.hive_id === measure.hive_id && m.timestamp === measure.timestamp);
      if (existing) {
        return { measure: existing, created: false };
      }
      added.push(measure);
      return { measure, created: true };
    },
  };
}

// Une trame valide, au format du § 6.5.
const validMeasure = {
  timestamp: "2026-10-31T00:00:00Z",
  weight_kg: 36.84,
  temp_internal_c: 34.4,
  humidity_pct: 64,
};

test("enregistre une mesure valide", async () => {
  const measuresRepository = createFakeMeasuresRepository();
  const service = createMeasuresService({ hivesService: fakeHivesService, measuresRepository });

  const { measure, created } = await service.addMeasure(admin, "SN-CASA-001", validMeasure);

  assert.equal(measure.hive_id, "SN-CASA-001");
  assert.equal(measure.timestamp, "2026-10-31T00:00:00Z");
  assert.equal(measure.battery_pct, null); // champ facultatif absent
  assert.equal(created, true);
  assert.equal(measuresRepository.added.length, 1);
});

// TP 8 : rejouer la même trame ne crée pas de doublon.
test("une trame reçue deux fois n'est enregistrée qu'une fois", async () => {
  const measuresRepository = createFakeMeasuresRepository();
  const service = createMeasuresService({ hivesService: fakeHivesService, measuresRepository });

  await service.addMeasure(admin, "SN-CASA-001", validMeasure);
  const second = await service.addMeasure(admin, "SN-CASA-001", validMeasure);

  assert.equal(second.created, false);
  assert.equal(measuresRepository.added.length, 1);
});

test("refuse une trame qui désigne une autre ruche que le chemin", async () => {
  const measuresRepository = createFakeMeasuresRepository();
  const service = createMeasuresService({ hivesService: fakeHivesService, measuresRepository });

  await assert.rejects(
    service.addMeasure(admin, "SN-CASA-001", { ...validMeasure, hive_id: "SN-CASA-002" }),
    ValidationError,
  );
  assert.equal(measuresRepository.added.length, 0); // rien n'a été enregistré
});

test("signale une ruche inconnue", async () => {
  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository: createFakeMeasuresRepository(),
  });

  await assert.rejects(service.addMeasure(admin, "SN-CASA-999", validMeasure), NotFoundError);
});
