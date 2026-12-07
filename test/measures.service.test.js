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

// Faux service des ruches : une seule ruche existe.
const fakeHivesService = {
  async getHive(id) {
    if (id !== "SN-CASA-001") {
      throw new NotFoundError(`Aucune ruche ne porte l'identifiant ${id}.`);
    }
    return { id: "SN-CASA-001", site_id: "SN-CASA" };
  },
};

// Faux repository des mesures : il garde simplement ce qu'on lui donne.
function createFakeMeasuresRepository() {
  const added = [];
  return {
    added,
    async add(measure) {
      added.push(measure);
      return measure;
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

  const measure = await service.addMeasure("SN-CASA-001", validMeasure);

  assert.equal(measure.hive_id, "SN-CASA-001");
  assert.equal(measure.timestamp, "2026-10-31T00:00:00Z");
  assert.equal(measure.battery_pct, null); // champ facultatif absent
  assert.equal(measuresRepository.added.length, 1);
});

test("refuse un poids hors de sa plage physique", async () => {
  const measuresRepository = createFakeMeasuresRepository();
  const service = createMeasuresService({ hivesService: fakeHivesService, measuresRepository });

  await assert.rejects(
    service.addMeasure("SN-CASA-001", { ...validMeasure, weight_kg: 500 }),
    ValidationError,
  );
  assert.equal(measuresRepository.added.length, 0); // rien n'a été enregistré
});

test('refuse une valeur qui n\'est pas un nombre, comme "abc"', async () => {
  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository: createFakeMeasuresRepository(),
  });

  await assert.rejects(
    service.addMeasure("SN-CASA-001", { ...validMeasure, weight_kg: "abc" }),
    ValidationError,
  );
});

test("signale une ruche inconnue", async () => {
  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository: createFakeMeasuresRepository(),
  });

  await assert.rejects(service.addMeasure("SN-CASA-999", validMeasure), NotFoundError);
});
