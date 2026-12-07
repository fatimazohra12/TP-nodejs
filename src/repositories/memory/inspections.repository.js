// Accès aux inspections, version en mémoire.

export function createInspectionsRepository() {
  const inspections = [];

  return {
    async add(inspection) {
      inspections.push(inspection);
      return inspection;
    },

    // Inspections d'une ruche, de la plus récente à la plus ancienne,
    // selon la date de l'inspection sur le terrain.
    async findByHive(hiveId) {
      return inspections
        .filter((i) => i.hive_id === hiveId)
        .sort((a, b) => Date.parse(b.inspected_at) - Date.parse(a.inspected_at));
    },
  };
}
