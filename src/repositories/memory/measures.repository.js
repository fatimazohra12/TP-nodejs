// Accès aux mesures, version en mémoire.
// Le tri et la pagination sont ici, dans l'accès aux données : au jour 2, ils deviendront
// ORDER BY measured_at DESC LIMIT … OFFSET … dans une requête SQL.

export function createMeasuresRepository() {
  const measures = [];

  return {
    async add(measure) {
      measures.push(measure);
      return measure;
    },

    // Mesures d'une ruche, de la plus récente à la plus ancienne, page par page.
    // filter crée un nouveau tableau : le tri ne modifie pas l'historique stocké.
    // On compare des dates et non des chaînes : « 2026-10-31T10:00:00+01:00 » et
    // « 2026-10-31T09:00:00Z » désignent le même instant.
    async findByHive(hiveId, { limit, offset }) {
      return measures
        .filter((m) => m.hive_id === hiveId)
        .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
        .slice(offset, offset + limit);
    },
  };
}
