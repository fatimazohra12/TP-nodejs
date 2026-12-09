// Règles métier des ruches.
//
// Un service reçoit ses dépendances en paramètre (injection) au lieu de les importer :
// il ne sait pas si le repository travaille en mémoire ou sur PostgreSQL.
// C'est ce qui permet de changer de base de données, ou de tester le service avec un
// faux repository, sans modifier une ligne du service.
//
// Depuis le TP 7, chaque méthode reçoit l'utilisateur (issu du jeton) en premier
// paramètre, et la règle d'accès n'est écrite qu'une seule fois : canAccessHive.

import { NotFoundError, ForbiddenError } from "../errors.js";

// Qui voit quoi : admin et gestionnaire voient tout, le coordinateur voit son site,
// l'apiculteur voit ses ruches (owner_id).
export function canAccessHive(user, hive) {
  switch (user.role) {
    case "admin":
    case "gestionnaire":
      return true;
    case "coordinateur":
      return hive.site_id === user.site_id;
    case "apiculteur":
      return hive.owner_id === user.id;
    default:
      return false;
  }
}

export function createHivesService({ hivesRepository }) {
  return {
    async listHives(user, { site_id } = {}) {
      if (user.role === "coordinateur") {
        if (site_id && site_id !== user.site_id) {
          throw new ForbiddenError(`Vous n'avez pas accès au site ${site_id}.`);
        }
        return hivesRepository.findAll({ site_id: user.site_id });
      }
      if (user.role === "apiculteur") {
        return hivesRepository.findAll({ site_id, owner_id: user.id });
      }
      return hivesRepository.findAll({ site_id }); // admin, gestionnaire
    },

    // Renvoie la ruche, ou lève une NotFoundError.
    // Les autres services s'en servent pour vérifier qu'une ruche existe.
    // L'existence d'abord (404), les droits ensuite (403).
    async getHive(user, id) {
      const hive = await hivesRepository.findById(id);
      if (!hive) {
        throw new NotFoundError(`Aucune ruche ne porte l'identifiant ${id}.`);
      }
      if (!canAccessHive(user, hive)) {
        throw new ForbiddenError(`Vous n'avez pas accès à la ruche ${id}.`);
      }
      return hive;
    },
  };
}
