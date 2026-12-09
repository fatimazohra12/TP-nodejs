// src/controllers/inspections.controller.js
export function createInspectionsController({ inspectionsService }) {
  return {
    // POST /api/inspections/sync
    // Toujours 200 si le lot est bien formé : le détail (créé, inchangé, conflit…) est dans la réponse.
    async sync(req, res) {
      res.json(await inspectionsService.syncInspections(req.user, req.validated.inspections));
    },
  };
}
