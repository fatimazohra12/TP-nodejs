// Contrôleur des ruches, de leurs mesures et de leurs inspections.
//
// Un contrôleur fait la traduction entre HTTP et le service, et rien d'autre :
//   - il lit la requête (req.params, req.query, req.body) ;
//   - il appelle le service ;
//   - il écrit la réponse (code de statut et JSON), ou traduit l'erreur levée.
// Aucune règle métier ici : elles sont dans les services.
// Règle à respecter : un contrôleur n'importe jamais un repository.

import { sendProblem, sendError } from "../utils/problem.js";

// Lit limit et offset dans la query string, avec leurs valeurs par défaut.
// C'est de la lecture de requête HTTP, d'où sa place dans le contrôleur.
// Les paramètres de requête arrivent toujours sous forme de chaînes : il faut les convertir.
// Number("abc") donne NaN et Number("1.5") donne 1.5 : Number.isInteger refuse les deux.
function readPagination(query) {
  const limit = query.limit === undefined ? 50 : Number(query.limit);
  const offset = query.offset === undefined ? 0 : Number(query.offset);

  if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
    return { error: "Le paramètre limit doit être un entier compris entre 1 et 500." };
  }
  if (!Number.isInteger(offset) || offset < 0) {
    return { error: "Le paramètre offset doit être un entier positif ou nul." };
  }
  return { limit, offset };
}

export function createHivesController({ hivesService, measuresService, inspectionsService }) {
  return {
    // GET /api/hives et GET /api/hives?site_id=SN-CASA
    async listHives(req, res) {
      const hives = await hivesService.listHives({ site_id: req.query.site_id });
      res.json(hives);
    },

    // GET /api/hives/:id
    async getHive(req, res) {
      try {
        const hive = await hivesService.getHive(req.params.id);
        res.json(hive);
      } catch (err) {
        sendError(res, err);
      }
    },

    // GET /api/hives/:id/measures?limit=50&offset=0
    async listMeasures(req, res) {
      const pagination = readPagination(req.query);
      if (pagination.error) {
        return sendProblem(res, 400, pagination.error);
      }
      try {
        const page = await measuresService.listMeasures(req.params.id, pagination);
        res.json(page);
      } catch (err) {
        sendError(res, err);
      }
    },

    // POST /api/hives/:id/measures
    async addMeasure(req, res) {
      try {
        // Avec Express 5, req.body vaut undefined si la requête n'a pas de corps JSON :
        // « ?? {} » permet de répondre 400 au lieu de planter (erreur 500).
        const measure = await measuresService.addMeasure(req.params.id, req.body ?? {});
        res.status(201).json(measure);
      } catch (err) {
        sendError(res, err);
      }
    },

    // GET /api/hives/:id/inspections
    async listInspections(req, res) {
      try {
        const inspections = await inspectionsService.listInspections(req.params.id);
        res.json(inspections);
      } catch (err) {
        sendError(res, err);
      }
    },

    // POST /api/hives/:id/inspections
    async addInspection(req, res) {
      try {
        const inspection = await inspectionsService.addInspection(req.params.id, req.body ?? {});
        res.status(201).json(inspection);
      } catch (err) {
        sendError(res, err);
      }
    },
  };
}
