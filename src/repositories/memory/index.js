// Crée l'ensemble des repositories en mémoire.
// Au jour 2, un fichier équivalent créera les repositories PostgreSQL, avec les mêmes
// noms et les mêmes méthodes : seul server.js changera pour choisir l'un ou l'autre.

import { HIVES } from "./seed.js";
import { createHivesRepository } from "./hives.repository.js";
import { createMeasuresRepository } from "./measures.repository.js";
import { createInspectionsRepository } from "./inspections.repository.js";

export function createMemoryRepositories() {
  return {
    hivesRepository: createHivesRepository(HIVES),
    measuresRepository: createMeasuresRepository(),
    inspectionsRepository: createInspectionsRepository(),
  };
}
