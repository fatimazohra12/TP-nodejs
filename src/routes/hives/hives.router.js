// Routes des ruches : associe chaque verbe et chaque chemin à une méthode du contrôleur.
// Le router ne contient plus aucune logique, il se lit comme le sommaire de l'API (docs/api.md).
// Les chemins sont relatifs : le router est monté sur /api/hives dans app.js.

import express from "express";
import { validate } from "../../middlewares/validate.js";
import {
  hivesQuerySchema,
  paginationSchema,
  measureSchema,
  inspectionSchema,
} from "../../validators/schemas.js";

export function createHivesRouter(controller) {
  const router = express.Router();

  router.get("/", validate(hivesQuerySchema, "query"), controller.listHives);
  router.get("/:id", controller.getHive);

  router.get("/:id/measures", validate(paginationSchema, "query"), controller.listMeasures);
  router.post("/:id/measures", validate(measureSchema), controller.addMeasure);

  router.get("/:id/inspections", controller.listInspections);
  router.post("/:id/inspections", validate(inspectionSchema), controller.addInspection);

  return router;
}
