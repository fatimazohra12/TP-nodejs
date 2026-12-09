# Queen Bee API : TP 5, branchement PostgreSQL

## Import en masse (étape 6)

1. **Temps.** Mode `ligne` : 14 137 ms. Mode `lot` : 311 ms, soit environ 45 fois plus vite. L'écart vient du nombre d'allers-retours avec la base : le mode ligne envoie 4 800 requêtes, chacune validée séparément (une écriture sur disque à chaque fois), alors que le mode lot n'en envoie que 5 et ne valide qu'une seule fois à la fin.

2. **Erreur à la 2 001e mesure.** En mode `ligne`, les 2 000 premières mesures restent en base, car chaque INSERT est validé tout seul. En mode `lot`, il ne reste rien : l'erreur déclenche un `ROLLBACK` qui annule toute la transaction (tout ou rien).

3. **`pool.connect()`.** Une transaction (`BEGIN … COMMIT`) doit se dérouler sur une seule et même connexion. Avec `pool.query()`, chaque appel peut être servi par une connexion différente du pool : le `BEGIN` ne s'appliquerait pas aux requêtes suivantes, et le `COMMIT` ou le `ROLLBACK` non plus.

4. **`release()` absent du `finally`.** Chaque erreur laisserait une connexion empruntée sans jamais la rendre au pool. Avec un pool de 10 connexions, dix erreurs de suite les épuisent toutes : les requêtes suivantes attendent 5 secondes (`connectionTimeoutMillis`) puis échouent, et l'API ne peut plus parler à la base.
# TP 7 : authentification et contrôle d'accès

## Journal des requêtes interdites

Chaque requête ci-dessous a produit une ligne `[accès refusé]` dans le terminal du serveur.

| Requête interdite | Connecté en | Comment la produire | Code attendu | Code obtenu |
|---|---|---|---|---|
| Ressource d'un autre site | coord.sn-casa@queenbee.test | GET /api/hives?site_id=CI-AGBO | 403 | 403 « Vous n'avez pas accès au site CI-AGBO. » |
| Rôle insuffisant | api1.sn-casa@queenbee.test | POST /api/hives/SN-CASA-001/measures {"timestamp":"2026-11-03T09:00:00Z","weight_kg":36.8} | 403 | 403 « Action réservée aux rôles suivants : admin. » |
| Jeton expiré | admin@queenbee.test | JWT_ACCESS_TTL=10s dans .env, connexion, GET /api/hives après 10 s | 401 | 401 « Jeton d'accès invalide ou expiré. » |
| Jeton falsifié | admin@queenbee.test | une lettre changée dans la partie centrale du jeton, puis GET /api/hives | 401 | 401 « Jeton d'accès invalide ou expiré. » |
