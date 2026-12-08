# API Queen Bee

Toutes les erreurs suivent le format RFC 9457 (`application/problem+json`).
Les entrées sont validées par des schémas Joi : un champ non déclaré est refusé.

Erreurs communes : `400` (donnée ou JSON invalide), `404` (ressource ou route inconnue),
`409` (la ressource existe déjà), `413` (corps de plus de 1 Mo), `500` (erreur interne, sans détail).

## GET /api/hives

Liste les ruches, éventuellement filtrées par site.

**Paramètres de requête**

- `site_id` (facultatif) : identifiant du site, par exemple `SN-CASA`

**Réponses**

- `200` : tableau de ruches

```json
[
  {
    "id": "SN-CASA-001",
    "site_id": "SN-CASA",
    "ref_lat": 12.5743,
    "ref_lon": -16.2873,
    "status": "active"
  }
]
```

## GET /api/hives/:id

Renvoie une ruche à partir de son identifiant.

**Paramètres de chemin**

- `id` : identifiant de la ruche, par exemple `SN-CASA-001`

**Réponses**

- `200` : une ruche

```json
{
  "id": "SN-CASA-001",
  "site_id": "SN-CASA",
  "ref_lat": 12.5743,
  "ref_lon": -16.2873,
  "status": "active"
}
```

- `404`: Aucune ruche ne porte cet identifiant

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune ruche ne porte l'identifiant SN-CASA-999."
}
```

## POST /api/hives/:id/measures

Ajoute une mesure à l'historique d'une ruche.

**Paramètres de chemin**

- `id` : identifiant de la ruche, par exemple `SN-CASA-001`

**Corps** (`application/json`) : une trame au format du § 6.5 du cahier des charges

- obligatoires : `timestamp` (date ISO 8601, instant où le capteur a pris la mesure), `weight_kg` (nombre)
- facultatifs : `hive_id` (s'il est présent, doit être égal à `id`), `site_id`, `position_lat`, `position_lon`, `temp_internal_c`, `temp_external_c`, `humidity_pct`, `acoustic_activity_score`, `battery_pct`

```json
{
  "hive_id": "SN-CASA-001",
  "site_id": "SN-CASA",
  "timestamp": "2026-10-31T23:30:00Z",
  "position_lat": 12.574284,
  "position_lon": -16.287301,
  "weight_kg": 36.81,
  "temp_internal_c": 34.2,
  "temp_external_c": 24.7,
  "humidity_pct": 61,
  "acoustic_activity_score": 0.03,
  "battery_pct": 79
}
```

**Réponses**

- `201` : la mesure créée, au même format
- `400` : champ obligatoire manquant, ou `hive_id` différent de `id`
- `404` : aucune ruche ne porte cet identifiant

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "Le hive_id du corps (SN-CASA-002) ne correspond pas à la ruche SN-CASA-001."
}
```

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "timestamp est obligatoire. weight_kg est obligatoire."
}
```

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune ruche ne porte l'identifiant SN-CASA-999."
}
```

## GET /api/hives/:id/measures

Renvoie l'historique des mesures d'une ruche, de la plus récente à la plus ancienne, page par page.

**Paramètres de chemin**

- `id` : identifiant de la ruche, par exemple `SN-CASA-001`

**Paramètres de requête**

- `limit` (facultatif) : nombre de mesures par page, entier de 1 à 500, 50 par défaut
- `offset` (facultatif) : nombre de mesures à sauter, entier positif ou nul, 0 par défaut

Exemple : `?limit=50&offset=0` renvoie les 50 mesures les plus récentes, `?limit=50&offset=50` les 50 suivantes.

**Réponses**

- `200` : une page de mesures ; chaque élément de `items` a le format décrit dans `POST /api/hives/:id/measures`

```json
{
  "items": [
    {
      "hive_id": "SN-CASA-001",
      "site_id": "SN-CASA",
      "timestamp": "2026-10-31T23:45:00Z",
      "position_lat": 12.574298,
      "position_lon": -16.28731,
      "weight_kg": 36.89,
      "temp_internal_c": 34.4,
      "temp_external_c": 24,
      "humidity_pct": 64,
      "acoustic_activity_score": 0.02,
      "battery_pct": 79
    }
  ],
  "limit": 50,
  "offset": 0
}
```

- `400` : `limit` ou `offset` n'est pas un entier valide, ou `limit` dépasse 500

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "limit doit être inférieur ou égal à 500."
}
```

- `404` : aucune ruche ne porte cet identifiant

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune ruche ne porte l'identifiant SN-CASA-999."
}
```

## GET /api/hives/:id/inspections

Renvoie les inspections d'une ruche, de la plus récente à la plus ancienne.

**Paramètres de chemin**

- `id` : identifiant de la ruche, par exemple `SN-CASA-001`

**Réponses**

- `200` : tableau d'inspections ; chaque élément a le format décrit dans `POST /api/hives/:id/inspections`

```json
[
  {
    "id": "3f6c1e2a-8b4d-4c7e-9a51-2d0f6b8e4c93",
    "hive_id": "SN-CASA-001",
    "inspected_at": "2026-10-31T09:20:00Z",
    "colony_status": "normale",
    "queen_present": true,
    "observations": "Couvain régulier",
    "created_at": "2026-11-02T10:05:12Z"
  }
]
```

- `404`: aucune ruche ne porte cet identifiant

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune ruche ne porte l'identifiant SN-CASA-999."
}
```

## POST /api/hives/:id/inspections

Enregistre une inspection saisie sur le terrain, éventuellement hors connexion.

**Paramètres de chemin**

- `id` : identifiant de la ruche, par exemple `SN-CASA-001`

**Corps** (`application/json`)

- obligatoires :
  - `id` : UUID de l'inspection, généré par l'application mobile au moment de la saisie
  - `inspected_at` : date ISO 8601 de l'inspection sur le terrain, qui ne peut pas être dans le futur
  - `colony_status` : `forte`, `normale`, `faible` ou `morte`
- facultatifs :
  - `hive_id` : s'il est présent, doit être égal à l'identifiant de la ruche du chemin
  - `queen_present` : booléen
  - `observations` : texte de 2 000 caractères au plus

L'auteur de l'inspection n'est jamais fourni par le client : à partir du jour 2, il sera déduit de l'utilisateur authentifié.

```json
{
  "id": "3f6c1e2a-8b4d-4c7e-9a51-2d0f6b8e4c93",
  "inspected_at": "2026-10-31T09:20:00Z",
  "colony_status": "normale",
  "queen_present": true,
  "observations": "Couvain régulier"
}
```

**Réponses**

- `201` : l'inspection créée, complétée par `hive_id` et `created_at` (l'heure d'arrivée sur le serveur)

```json
{
  "id": "3f6c1e2a-8b4d-4c7e-9a51-2d0f6b8e4c93",
  "hive_id": "SN-CASA-001",
  "inspected_at": "2026-10-31T09:20:00Z",
  "colony_status": "normale",
  "queen_present": true,
  "observations": "Couvain régulier",
  "created_at": "2026-11-02T10:05:12Z"
}
```

- `400` : champ obligatoire manquant, `id` qui n'est pas un UUID, `colony_status` hors de la liste, `inspected_at` dans le futur, ou `hive_id` différent de la ruche du chemin

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "colony_status doit être l'une des valeurs suivantes : forte, normale, faible, morte."
}
```

- `404` : aucune ruche ne porte cet identifiant

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune ruche ne porte l'identifiant SN-CASA-999."
}
```
