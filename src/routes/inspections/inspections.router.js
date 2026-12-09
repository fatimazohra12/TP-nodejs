// src/routes/inspections/inspections.router.js
// Monté sur /api/inspections dans app.js. Réservé aux rôles qui saisissent des
// inspections sur le terrain : apiculteur et coordinateur (comme pour POST /:id/inspections).

import express from "express";
import { requireRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { syncSchema } from "../../validators/schemas.js";

export function createInspectionsRouter({ controller, requireAuth }) {
  const router = express.Router();

  router.post(
    "/sync",
    requireAuth,
    requireRole("apiculteur", "coordinateur"),
    validate(syncSchema),
    controller.sync,
  );

  return router;
}
