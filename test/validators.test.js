// Tests des schémas à travers l'intergiciel validate, sans serveur.

import { test } from "node:test";
import assert from "node:assert/strict";

import { validate } from "../src/middlewares/validate.js";
import {
  hivesQuerySchema,
  paginationSchema,
  measureSchema,
  inspectionSchema,
} from "../src/validators/schemas.js";
import { ValidationError } from "../src/errors.js";

function run(schema, data, source = "body") {
  const req = { [source]: data };
  validate(schema, source)(req, {}, () => {});
  return req.validated;
}

const measure = { timestamp: "2026-10-31T00:00:00Z", weight_kg: 36.8 };
const inspection = {
  id: "0b6c4a0e-6f1f-4d8e-9a39-2f3c9b1d7e55",
  inspected_at: "2026-11-01T09:00:00Z",
  colony_status: "forte",
};

test("refuse un poids hors de sa plage physique", () => {
  assert.throws(() => run(measureSchema, { ...measure, weight_kg: 500 }), ValidationError);
});

test('refuse un poids qui n\'est pas un nombre, comme "abc"', () => {
  assert.throws(() => run(measureSchema, { ...measure, weight_kg: "abc" }), ValidationError);
});

test("signale toutes les erreurs d'une mesure, en français", () => {
  assert.throws(() => run(measureSchema, { ...measure, weight_kg: 500, humidity_pct: 120 }), {
    message: "weight_kg doit être inférieur ou égal à 150. humidity_pct doit être inférieur ou égal à 100.",
  });
});

test("refuse une mesure sans corps", () => {
  assert.throws(() => run(measureSchema, undefined), {
    message: "timestamp est obligatoire. weight_kg est obligatoire.",
  });
});

test("pagination : valeurs par défaut, conversion et refus", () => {
  assert.deepEqual(run(paginationSchema, {}, "query"), { limit: 50, offset: 0 });
  assert.deepEqual(run(paginationSchema, { limit: "10" }, "query"), { limit: 10, offset: 0 });
  assert.throws(() => run(paginationSchema, { limit: "abc" }, "query"), {
    message: "limit doit être un nombre.",
  });
});

test("filtre des ruches : site_id est facultatif", () => {
  assert.deepEqual(run(hivesQuerySchema, {}, "query"), {});
  assert.deepEqual(run(hivesQuerySchema, { site_id: "SN-CASA" }, "query"), { site_id: "SN-CASA" });
});

test("accepte une inspection valide", () => {
  assert.equal(run(inspectionSchema, inspection).colony_status, "forte");
});

test("refuse un author_id dans une inspection", () => {
  assert.throws(() => run(inspectionSchema, { ...inspection, author_id: "x" }), {
    message: "author_id n'est pas un champ autorisé.",
  });
});

test("refuse une inspection datée du futur", () => {
  assert.throws(() => run(inspectionSchema, { ...inspection, inspected_at: "2099-01-01T00:00:00Z" }), {
    message: "inspected_at ne peut pas être dans le futur.",
  });
});
