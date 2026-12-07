// Point d'entrée : choisit les repositories, crée l'application et démarre le serveur HTTP.
// Au jour 2, seule la ligne qui crée les repositories changera, pour passer à PostgreSQL.

import { config } from "./config.js";
import { createApp } from "./app.js";
import { createMemoryRepositories } from "./repositories/memory/index.js";

const app = createApp(createMemoryRepositories());

app.listen(config.port, () => {
  console.log(`API Queen Bee sur http://localhost:${config.port} (${config.env})`);
});
