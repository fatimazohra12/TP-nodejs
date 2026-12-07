// Intergiciel de journalisation maison : une ligne par requête, avec la méthode,
// l'URL, le code de statut et la durée de traitement.
// Il sert à comprendre le mécanisme ; morgan fait ensuite la même chose en une ligne.

export const requestLogger = (req, res, next) => {
  // performance.now() mesure le temps écoulé avec une précision inférieure à la
  // milliseconde, utile pour des routes en mémoire qui répondent très vite.
  const debut = performance.now();

  // À cet instant, la route n'a pas encore répondu : res.statusCode vaut toujours 200.
  // On attend donc l'événement « finish », émis quand la réponse est entièrement
  // envoyée, pour connaître le vrai code de statut et la vraie durée.
  res.on("finish", () => {
    const duree = (performance.now() - debut).toFixed(1);

    // req.originalUrl garde l'adresse complète (/api/hives/SN-CASA-001).
    // Dans un router monté sur /api/hives, req.url n'en contient que la fin (/SN-CASA-001).
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${duree} ms`,
    );
  });

  // Passe la main à l'intergiciel ou à la route suivante.
  // Sans cet appel, la requête reste bloquée et le client n'obtient jamais de réponse.
  next();
};
