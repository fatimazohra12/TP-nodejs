// Routes des ruches : associe chaque verbe et chaque chemin à une méthode du contrôleur.
// Le router ne contient plus aucune logique, il se lit comme le sommaire de l'API (docs/api.md).
// Les chemins sont relatifs : le router est monté sur /api/hives dans app.js.

import express from "express";

export function createHivesRouter(controller) {
  const router = express.Router();

  router.get("/", controller.listHives);
  router.get("/:id", controller.getHive);

  router.get("/:id/measures", controller.listMeasures);
  router.post("/:id/measures", controller.addMeasure);

  router.get("/:id/inspections", controller.listInspections);
  router.post("/:id/inspections", controller.addInspection);

  return router;
}
