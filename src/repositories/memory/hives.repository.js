// Accès aux ruches, version en mémoire.
//
// Un repository ne fait qu'une chose : lire et écrire les données. Il ne contient
// aucune règle métier et ne connaît pas HTTP.
//
// Ses méthodes sont async alors qu'un tableau répond instantanément : au jour 2, le
// repository PostgreSQL aura exactement les mêmes méthodes, forcément asynchrones.
// Le service, qui fait déjà « await », ne verra aucune différence.

export function createHivesRepository(initialHives = []) {
  // Copie des données de départ : chaque repository a ses propres données,
  // ce qui permet aussi aux tests de repartir d'un état connu.
  const hives = initialHives.map((hive) => ({ ...hive }));

  return {
    async findAll({ site_id } = {}) {
      return site_id ? hives.filter((h) => h.site_id === site_id) : [...hives];
    },

    // Renvoie la ruche, ou null si elle n'existe pas (comme une requête SQL sans résultat).
    async findById(id) {
      return hives.find((h) => h.id === id) ?? null;
    },
  };
}
