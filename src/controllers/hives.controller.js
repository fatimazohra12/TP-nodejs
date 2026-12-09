// Contrôleur des ruches, de leurs mesures et de leurs inspections.
//
// Un contrôleur fait la traduction entre HTTP et le service, et rien d'autre :
//   - il lit la requête (req.params, et req.validated rempli par validate) ;
//   - il appelle le service ;
//   - il écrit la réponse (code de statut et JSON).
// Les erreurs ne sont pas traitées ici : Express 5 les transmet à errorHandler.
// Aucune règle métier ici : elles sont dans les services.
// Règle à respecter : un contrôleur n'importe jamais un repository.

export function createHivesController({ hivesService, measuresService, inspectionsService }) {
  return {
    // GET /api/hives et GET /api/hives?site_id=SN-CASA
    async listHives(req, res) {
      res.json(await hivesService.listHives(req.user, req.validated));
    },

    // GET /api/hives/:id
    async getHive(req, res) {
      res.json(await hivesService.getHive(req.user, req.params.id));
    },

    // GET /api/hives/:id/measures?limit=50&offset=0
    async listMeasures(req, res) {
      res.json(await measuresService.listMeasures(req.user, req.params.id, req.validated));
    },

    // POST /api/hives/:id/measures
    // Depuis le TP 8 : 201 si la mesure est nouvelle, 200 si elle était déjà en base (rejeu).
    async addMeasure(req, res) {
      const { measure, created } = await measuresService.addMeasure(req.user, req.params.id, req.validated);
      res.status(created ? 201 : 200).json(measure);
    },

    // GET /api/hives/:id/inspections
    async listInspections(req, res) {
      res.json(await inspectionsService.listInspections(req.user, req.params.id));
    },

    // POST /api/hives/:id/inspections
    // Depuis le TP 8 : 201 si l'inspection est nouvelle, 200 si elle était déjà en base (rejeu).
    async addInspection(req, res) {
      const { inspection, created } = await inspectionsService.addInspection(req.user, req.params.id, req.validated);
      res.status(created ? 201 : 200).json(inspection);
    },
  };
}
