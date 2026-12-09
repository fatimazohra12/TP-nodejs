// Routes des ruches : associe chaque verbe et chaque chemin à une méthode du contrôleur.
// Le router ne contient plus aucune logique, il se lit comme le sommaire de l'API (docs/api.md).
// Les chemins sont relatifs : le router est monté sur /api/hives dans app.js.
//
// Toutes les routes demandent un jeton : router.use(requireAuth) en tête.
// L'envoi de mesures est réservé à l'administrateur (il simule la passerelle),
// l'envoi d'inspections aux apiculteurs et coordinateurs.

import express from "express";
import { requireRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import {
  hivesQuerySchema,
  paginationSchema,
  measureSchema,
  inspectionSchema,
} from "../../validators/schemas.js";

export function createHivesRouter({ controller, requireAuth }) {
  const router = express.Router();

  router.use(requireAuth);

  router.get("/", validate(hivesQuerySchema, "query"), controller.listHives);
  router.get("/:id", controller.getHive);

  router.get("/:id/measures", validate(paginationSchema, "query"), controller.listMeasures);
  router.post("/:id/measures", requireRole("admin"), validate(measureSchema), controller.addMeasure);

  router.get("/:id/inspections", controller.listInspections);
  router.post("/:id/inspections", requireRole("apiculteur", "coordinateur"), validate(inspectionSchema), controller.addInspection);

  return router;
}
