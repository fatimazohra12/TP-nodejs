// Règles métier des ruches.
//
// Un service reçoit ses dépendances en paramètre (injection) au lieu de les importer :
// il ne sait pas si le repository travaille en mémoire ou sur PostgreSQL.
// C'est ce qui permet de changer de base de données, ou de tester le service avec un
// faux repository, sans modifier une ligne du service.

import { NotFoundError } from "../errors.js";

export function createHivesService({ hivesRepository }) {
  return {
    async listHives({ site_id } = {}) {
      return hivesRepository.findAll({ site_id });
    },

    // Renvoie la ruche, ou lève une NotFoundError.
    // Les autres services s'en servent pour vérifier qu'une ruche existe.
    async getHive(id) {
      const hive = await hivesRepository.findById(id);
      if (!hive) {
        throw new NotFoundError(`Aucune ruche ne porte l'identifiant ${id}.`);
      }
      return hive;
    },
  };
}
