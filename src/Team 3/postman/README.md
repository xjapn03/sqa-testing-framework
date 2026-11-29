# Postman / Newman (CT)

Coleccion usada por el pipeline CT (`ct:run`).

- `QA3-Team3-Trello.postman_collection.json`: suite de API de Trello (71 requests).
- `qa3-team3.postman_environment.json`: environment sin secretos. `protocol`, `host`, `basePath` e `idMember` son fijos; `key` y `token` se inyectan desde las variables protegidas de GitLab CI.

## Ejecutar en local

```bash
cd "src/Team 3"
export TRELLO_KEY=...
export TRELLO_TOKEN=...
npx newman run postman/QA3-Team3-Trello.postman_collection.json \
  -e postman/qa3-team3.postman_environment.json \
  --env-var "key=$TRELLO_KEY" \
  --env-var "token=$TRELLO_TOKEN" \
  --reporters junit,htmlextra \
  --reporter-junit-export reports/newman.xml \
  --reporter-htmlextra-export reports/newman.html
```

## Notas

- Se elimino el caso `saved search` porque la API actual responde `401 unauthorized feature requested`; no forma parte de los casos vigentes del proyecto.
- Los casos de Custom Fields requieren el Power-Up habilitado en el plan de Trello. En CI las credenciales protegidas lo tienen; en un entorno local sin Power-Up esos casos fallan con `403`.
- Los reportes HTML/XML pueden contener URLs resueltas con credenciales. `scripts/sanitize-newman-report.js` las reemplaza por `[REDACTED]` antes de publicar artifacts.
