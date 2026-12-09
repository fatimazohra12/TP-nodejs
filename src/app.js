// Assemblage de l'application Express.
//
// createApp reçoit les repositories et câble toutes les couches :
//   repositories → services → contrôleur → router.
// C'est le seul endroit où les couches se connaissent. Les dépendances sont donc
// injectées, et non importées en dur dans chaque fichier : au jour 2, il suffira de
// passer les repositories PostgreSQL au lieu des repositories en mémoire.
//
// Le démarrage du serveur (app.listen) est dans server.js : les tests peuvent ainsi
// créer une application sans ouvrir de port.

import express from "express";
import morgan from "morgan";

import { requestLogger } from "./middlewares/requestLogger.js";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";
import { createRequireAuth } from "./middlewares/auth.js";
import { config } from "./config.js";
import { createHivesService } from "./services/hives.service.js";
import { createMeasuresService } from "./services/measures.service.js";
import { createInspectionsService } from "./services/inspections.service.js";
import { createAuthService } from "./services/auth.service.js";
import { createHivesController } from "./controllers/hives.controller.js";
import { createAuthController } from "./controllers/auth.controller.js";
import { createInspectionsController } from "./controllers/inspections.controller.js";
import { createHivesRouter } from "./routes/hives/hives.router.js";
import { createAuthRouter } from "./routes/auth/auth.router.js";
import { createInspectionsRouter } from "./routes/inspections/inspections.router.js";

export function createApp({ hivesRepository, measuresRepository, inspectionsRepository, usersRepository }) {
  // 1. Les services reçoivent leurs dépendances.
  // measuresService et inspectionsService utilisent hivesService pour vérifier qu'une ruche existe.
  const hivesService = createHivesService({ hivesRepository });
  const measuresService = createMeasuresService({ hivesService, measuresRepository });
  const inspectionsService = createInspectionsService({ hivesService, inspectionsRepository });
  const authService = createAuthService({ usersRepository, auth: config.auth });
  const requireAuth = createRequireAuth(authService);

  // 2. Les contrôleurs reçoivent les services, jamais les repositories.
  const hivesController = createHivesController({ hivesService, measuresService, inspectionsService });
  const authController = createAuthController({ authService });
  const inspectionsController = createInspectionsController({ inspectionsService });

  // 3. L'application Express. Les intergiciels s'exécutent dans l'ordre où ils sont
  // déclarés : la journalisation vient en premier pour voir passer toutes les requêtes.
  const app = express();

  app.use(requestLogger);
  app.use(morgan("dev"));
  app.use(express.json({ limit: "1mb" }));

  // Point de santé, hors de /api et sans authentification.
  app.get("/health", (req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.use("/api/auth", createAuthRouter({ controller: authController, requireAuth }));
  app.use("/api/hives", createHivesRouter({ controller: hivesController, requireAuth }));
  app.use("/api/inspections", createInspectionsRouter({ controller: inspectionsController, requireAuth }));

  // Toujours en dernier : route inconnue, puis erreurs.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
