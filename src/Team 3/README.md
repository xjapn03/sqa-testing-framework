# Team 3 - Automatización de API de Trello

Framework de pruebas automatizadas para la API REST de Trello, desarrollado por el Equipo 3 en la materia Ingeniería de Calidad de Software III.

- **Lenguaje:** JavaScript (Node 22/24, ESM)
- **Cliente HTTP:** [Ky](https://github.com/sindresorhus/ky)
- **Test runner:** [Vitest](https://vitest.dev)
- **Validación de schemas:** [Zod](https://zod.dev)
- **Linter:** [ESLint](https://eslint.org)

## Integrantes y módulos

| Integrante | Módulo | Carpeta |
|---|---|---|
| Maximo Testa | Cards | `tests/cards` |
| Mayoli Catari | Checklist | `tests/checklists` |
| Andreina Olivares | Custom Fields | `tests/custom-fields` |
| Alejandra Valenzuela | List | `tests/lists` |
| Juan Peraza | Members | `tests/members` |

## Requisitos

- Node.js 22 o superior
- Una API key y un token de Trello (https://trello.com/power-ups/admin)

## Cómo ejecutar

```bash
npm install
cp .env.example .env     # en Windows: copy .env.example .env
# completar .env con las credenciales propias
npm test
```

`npm test` ejecuta todos los tests con un único comando. Para generar un reporte JSON (que se adjunta al Pull Request):

```bash
npm run test:report
```

El reporte queda en `reports/results.json`.

### Variables de entorno

| Variable | Descripción |
|---|---|
| `TRELLO_BASE_URL` | URL base de la API (opcional, por defecto `https://api.trello.com/1`) |
| `TRELLO_KEY` | API key de Trello |
| `TRELLO_TOKEN` | Token asociado a esa API key |
| `TRELLO_ID_MEMBER` | ID o alias del miembro para los tests de Members (opcional, por defecto `me`) |
| `LOG_LEVEL` | Nivel mínimo del log: `debug`, `info`, `warn` o `error` (opcional, por defecto `info`) |
| `LOG_FILE` | Ruta del archivo de log (opcional, por defecto `logs/test-run.log`) |

> **Importante:** el archivo `.env` no se sube nunca al repositorio (está en `.gitignore`). Si una credencial se expone, hay que revocarla y generar una nueva.

## Estructura del proyecto

```
src/Team 3/
├─ shared/                       Código y utilidades compartidas
│  ├─ api/
│  │  ├─ endpoints.js            Rutas de la API de Trello (sin endpoints hardcodeados)
│  │  └─ request-manager.js      Singleton de peticiones HTTP con Ky
│  ├─ core/
│  │  ├─ config.js               Lee y valida las variables de entorno
│  │  ├─ constants.js            URL base, timeouts, estados HTTP y valores por defecto
│  │  ├─ logger.js               Logger a archivo con redacción de secretos
│  │  └─ schemas.js              Schemas Zod por entidad
│  ├─ fixtures/
│  │  └─ test-data.js            Fixtures compartidos (Members)
│  ├─ reporters/
│  │  ├─ file-reporter.js        Reporter de Vitest que escribe en el log
│  │  └─ html-reporter.js        Reporter HTML de Vitest
│  └─ support/
│     ├─ helpers.js              Crear/borrar datos para hooks
│     ├─ hooks.js                Hooks comunes (useTempBoard)
│     └─ setup.js                Hooks globales de archivo
├─ tests/
│  ├─ unit/
│  │  ├─ logger.test.js
│  │  ├─ request-manager.test.js
│  │  └─ schemas.test.js
│  ├─ cards/
│  ├─ checklists/
│  ├─ custom-fields/
│  ├─ lists/
│  └─ members/
├─ docs/                         Evidencia y documento del Lab 5
├─ reports/                      Generado por las corridas (no se versiona)
├─ logs/                         Generado por las corridas (no se versiona)
├─ .env.example
├─ eslint.config.js
├─ package.json
├─ vitest.config.js
└─ README.md
```

Cada carpeta de `tests/<feature>` contiene un archivo por caso de prueba: `[XX]-[FEAT-<MÓDULO>]-[HLTC-00X].test.js`.

### Casos de Lists

| Caso | Endpoint | Qué valida |
|---|---|---|
| HLTC-001 | `POST /lists`, `GET /lists/{id}` | Creación de una lista en un tablero |
| HLTC-002 | `PUT /lists/{id}` | Renombrado de una lista |
| HLTC-003 | `PUT /lists/{id}` (`closed=true`) | Archivado de una lista |
| HLTC-004 | `PUT /lists/{id}` (`idBoard`) | Movimiento de una lista a otro tablero |
| HLTC-005 | `POST /lists` sin datos obligatorios | Rechazo 400 (3 casos: sin `name`, sin `idBoard`, sin ambos) |
| HLTC-006 | `POST /lists` (`pos=top`) | La lista creada con `pos=top` queda primera en el tablero |
| HLTC-007 | `PUT /lists/{id}` (`closed=false`) | Desarchivado de una lista y reaparición entre las activas |
| HLTC-008 | `PUT /lists/{id}` (`pos=top`) | Reordenamiento de listas dentro del tablero |
| HLTC-009 | `POST /lists` sin credenciales | Rechazo 401 y tablero sin listas nuevas |
| HLTC-010 | `POST /lists/{id}/archiveAllCards` | Archivado de todas las tarjetas de una lista |

### Casos de Members

| Caso | Endpoint | Qué valida |
|---|---|---|
| HLTC-001 | `GET /members/{id}` | Perfil con campos seleccionados y consistencia entre `me` y el id |
| HLTC-002 | `POST/GET/DELETE /members/{id}/boardStars` | Ciclo de vida de un board star |
| HLTC-003 | `PUT /members/{id}` sin token | Rechazo 400 y perfil sin cambios |
| HLTC-004 | `POST/GET/DELETE /members/{id}/boardBackgrounds` | Subida multipart de un PNG 64x64 |
| HLTC-005 | `GET /members/{id}/boards` | Tableros abiertos, schema y tablero aislado incluido |
| HLTC-006 | `GET /members/{id}/boards?filter=closed` | Solo tableros cerrados e inclusión de un tablero cerrado temporal |
| HLTC-007 | `PUT /members/{id}` con token inválido | Rechazo 401 y perfil sin cambios |
| HLTC-008 | `DELETE /members/{id}/boardStars/{id}` | Borrado idempotente de un star inexistente y rechazo 400 de un id malformado |
| HLTC-009 | `GET /members/{id}/boardBackgrounds?filter=...` | Filtros `custom` y `default`, y rechazo 400 de un filtro inválido |
| HLTC-010 | `GET /members/{id}/boards?filter=starred` | Tableros favoritos e inclusión/exclusión del star creado |

La creación de saved searches responde `401 unauthorized feature requested` con la API key actual; por eso HLTC-001 valida la lectura del perfil y HLTC-003 la actualización rechazada sin token.

HLTC-002, HLTC-005, HLTC-006, HLTC-008 y HLTC-010 usan `useTempBoard` para el tablero aislado; HLTC-001, HLTC-003, HLTC-004, HLTC-007 y HLTC-009 no necesitan tablero.

### Casos de Cards

| Caso | Endpoint | Qué valida |
|---|---|---|
| HLTC-001 | `POST /cards`, `GET /cards/{id}` | Creación de una tarjeta en una lista |
| HLTC-002 | `PUT /cards/{id}` | Actualización de nombre y descripción |
| HLTC-003 | `PUT /cards/{id}` (`idLabels`) | Vinculación de una label a una tarjeta |
| HLTC-004 | `POST /cards` sin `idList` | Rechazo 400 y ninguna tarjeta creada |
| HLTC-005 | `DELETE /cards/{id}` | Eliminación permanente de la tarjeta |
| HLTC-006 | `DELETE /cards/{id}/idLabels/{idLabel}` | Desvinculación de una label; la tarjeta y la label siguen existiendo |
| HLTC-007 | `POST /cards` (`idCardSource`) | Copia de una tarjeta; la copia es independiente y el origen no cambia |
| HLTC-008 | `POST /cards/{id}/idMembers`, `GET /cards/{id}/members` | Asignación de un miembro a una tarjeta |
| HLTC-009 | `PUT /cards/{id}` (`idList`) | Movimiento de una tarjeta entre listas del mismo tablero |
| HLTC-010 | `POST/GET/PUT/DELETE /cards/{id}/actions/comments` | Ciclo de vida de un comentario: crear, editar y eliminar |

Todos los casos usan `useTempBoard` para el tablero aislado.

## Convenciones

### Nombre de los tests

```
[MT]-[FEAT-<MÓDULO>]-[HLTC-00X] <descripción clara del comportamiento> @priority:<high|medium|low>
```

Ejemplo:

```
[MT]-[FEAT-CARDS]-[HLTC-005] Verificar que una petición DELETE elimine permanentemente la tarjeta @priority:high @type:acceptance
```
### Tags y filtrado

Cada `describe` declara tags reales de Vitest, registrados en `vitest.config.js` (con `strictTags: true`, un tag no declarado hace fallar la corrida):

- Tipo: `functional`, `negative`, `acceptance`, `unit`
- Momento de ejecución: `smoke`, `regression`

```javascript
describe(`${TEST_ID} <título> @priority:high`, { tags: ["acceptance", "smoke"] }, () => { /* ... */ });
```

Para correr por tag: `npm run test:smoke`, o cualquier expresión con `npm run test:tag -- "negative and smoke"`.


### Estructura de cada test

Todos los tests siguen el mismo patrón **precondición → acción → validación → limpieza**:

| Etapa | Dónde se implementa |
|---|---|
| Precondición | `beforeAll` (usando `shared/support/helpers.js`) |
| Acción y validación | `it(...)` |
| Limpieza | `afterAll` |

### Hooks comunes
- `shared/support/setup.js` (registrado en `vitest.config.js` como `setupFiles`): `beforeAll` y `afterAll` globales que registran `file:start` y `file:end` en el log para todos los tests.
- `shared/support/hooks.js`: `useTempBoard(testId, prefix)` crea un tablero aislado como precondición y lo elimina como postcondición. Cada test agrega su propio `beforeAll` solo para datos específicos (por ejemplo, una lista).

### Las 4 verificaciones por test

Cada test valida, como mínimo:

1. **Status code** de la respuesta.
2. **Body**: campos y valores esperados.
3. **Schema**: estructura completa validada con Zod.
4. **Integridad de datos**: los datos enviados coinciden con los devueltos (o con un GET posterior).

### Constantes en los tests

No hay valores fijos dentro del cuerpo de los tests. Los textos (ID del caso, prefijo del tablero, nombres de listas, etc.) se definen como constantes en MAYÚSCULAS al inicio del archivo, o en `shared/fixtures/test-data.js` cuando se comparten:

```javascript
const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-001]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-001";
const LIST_NAME = "QA List Alejandra";

describe(`${TEST_ID} <título> @priority:high @type:acceptance`, () => { /* ... */ });
```

Las credenciales, la URL base y los IDs configurables nunca van en el código: se leen desde `shared/core/config.js`.

Los status codes esperados no se escriben como números: se importan de `HTTP_STATUS` (`shared/core/constants.js`), y los valores esperados (por ejemplo `closed: false`) también van como constantes al inicio del archivo:

```javascript
import { HTTP_STATUS } from "../../shared/core/constants.js";

expect(res.status).toBe(HTTP_STATUS.OK);
```

### Endpoints centralizados

Las rutas de la API viven en `shared/api/endpoints.js`. Ningún test ni helper arma rutas con strings sueltos:

```javascript
import { endpoints } from "../../shared/api/endpoints.js";

await requestManager.get(endpoints.cards.byId(cardId));
await requestManager.get(endpoints.boards.lists(boardId));
await requestManager.get(endpoints.members.boards(config.idMember));
```

La URL base, los timeouts y los estados HTTP están en `shared/core/constants.js`; `config.js` solo resuelve las variables de entorno.

### Cliente HTTP: RequestManager

Todas las peticiones pasan por `shared/api/request-manager.js`, que es un singleton:

```javascript
import { RequestManager } from "../../shared/api/request-manager.js";

const requestManager = RequestManager.getInstance();
```

- `get/post/put/delete(path, params, options)`: `params` son los query params.
- `options.auth = false` omite `key` y `token` para los casos negativos.
- `options.formData` envía un cuerpo multipart (por ejemplo, un background).
- `options.headers` agrega headers adicionales.
- Tiene timeout de 15 s y reintenta solo `GET`.
- Cada petición se registra en el log con método, ruta, estado y duración.
- La instancia es única: `new RequestManager()` lanza un error.

### Plantilla

```javascript
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { createCard, deleteCard } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { endpoints } from "../../shared/api/endpoints.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-00X]";

describe(`${TEST_ID} <título> @priority:high`, { tags: ["functional", "regression"] }, () => {
  let card;

  beforeAll(async () => {
    card = await createCard(); // precondición
    logger.info("test:precondition", { test: TEST_ID, cardId: card.id });
  });

  afterAll(async () => {
    await deleteCard(card.id); // limpieza
    logger.info("test:cleanup", { test: TEST_ID, cardId: card.id });
  });

  it("acción y validación", async () => {
    const res = await requestManager.get(endpoints.cards.byId(card.id));
    const body = await res.json();
    logger.info("test:action", { test: TEST_ID, status: res.status });

    expect(res.status).toBe(200);                          // 1. status code
    expect(body).toHaveProperty("id", card.id);            // 2. body
    expect(cardSchema.safeParse(body).success).toBe(true); // 3. schema
    expect(body.name).toBe(card.name);                     // 4. integridad de datos
  });
});
```

Para los casos negativos, el request manager devuelve los 4xx/5xx como respuesta (`throwHttpErrors: false`). Trello responde los errores en **texto plano**, por lo que se valida con `res.text()` y no con `res.json()`.

### Flujo de un test

```mermaid
flowchart LR
  A[beforeAll: precondición] --> B[Acción: request a la API]
  B --> C[Validación: status, body, schema, integridad]
  C --> D[afterAll: limpieza de datos]
```

## Definition of Done (DoD) de un test

Un test se considera terminado cuando cumple **todos** estos puntos:

1. Tiene un nombre claro y descriptivo, siguiendo la convención establecida.
2. Valida un solo comportamiento.
3. Tiene un resultado esperado definido: status code, body, schema e integridad de datos.
4. Es fácil de entender y mantener.
5. Incluye los datos necesarios para su ejecución.
6. Es autocontenido: crea sus propias precondiciones (tarjeta, label, tablero, etc.) y limpia los datos al finalizar.
7. Tiene tags de prioridad y tipo en el nombre, y el reporte de ejecución está adjunto al Pull Request.
8. El nuevo test pasa, o falla con un issue reportado, y los tests anteriores siguen pasando sin romperse.
9. Si la implementación es nueva, está documentada en este README, con diagrama mermaid cuando corresponda.
10. Los cambios son aprobados por al menos dos integrantes del equipo.

## Flujo de trabajo con Git

- La rama `main` está protegida: no se hace push directo.
- Cada cambio se hace en una rama propia: `feat/<modulo>-<descripcion>` (ejemplo: `feat/cards-hltc-001`).
- Se abre un Pull Request con el reporte de tests adjunto y se requieren 2 aprobaciones antes del merge.
- Commits con formato [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `chore:`, `test:`.

### Análisis de código con ESLint

Se implementó ESLint para revisar la calidad del código JavaScript y detectar posibles errores, como variables no utilizadas.

Para ejecutar el análisis:

```bash
npm run lint
```

La configuración está en `eslint.config.js`.

### Variables de configuración

Se revisaron los valores hardcoded del proyecto. Las credenciales y la URL base de Trello se obtienen mediante variables de entorno desde `shared/core/config.js`. Los textos propios de cada test (nombres, prefijos, IDs de caso) están definidos como constantes al inicio de cada archivo.

Las variables obligatorias son `TRELLO_KEY` y `TRELLO_TOKEN`. `TRELLO_BASE_URL` es opcional y usa `https://api.trello.com/1` si no se define. Los tests crean sus propios tableros y listas temporales, por lo que no se necesita un ID de lista fijo.

El archivo `.env.example` sirve como referencia para configurar el entorno. Las credenciales reales deben mantenerse en `.env`, sin subirlas al repositorio.

### Logger de archivo

Cada corrida agrega entradas en formato JSON Lines a `logs/test-run.log`:

```json
{"timestamp":"2026-11-19T18:55:00.000Z","level":"info","message":"suite:start","meta":{"files":26}}
{"timestamp":"2026-11-19T18:55:00.500Z","level":"info","message":"test:precondition","meta":{"test":"[AV]-[FEAT-LISTS]-[HLTC-001]","boardId":"..."}}
{"timestamp":"2026-11-19T18:55:01.000Z","level":"info","message":"test:result","meta":{"file":"tests/unit/logger.test.js","name":"logger > ...","state":"passed","duration":4}}
{"timestamp":"2026-11-19T18:55:01.500Z","level":"info","message":"request","meta":{"method":"GET","path":"members/me","status":200,"duration":120,"auth":true}}
{"timestamp":"2026-11-19T18:55:02.000Z","level":"info","message":"suite:end","meta":{"files":26,"total":23,"passed":19,"failed":3,"skipped":1,"duration":6100}}
```

- Niveles disponibles: `debug`, `info`, `warn` y `error`; se filtran con `LOG_LEVEL`.
- La ruta se puede cambiar con `LOG_FILE`.
- Las claves `key`, `token`, `apiKey`, `accessToken`, `authorization`, `password` y `secret` se escriben como `[REDACTED]`.
- El código del proyecto no usa `console`: todo se registra con `shared/core/logger.js`.
- Los tests registran con el logger su precondición (`test:precondition`), acción (`test:action`) y limpieza (`test:cleanup`).
- `logs/` está en `.gitignore`: el archivo es un artefacto local de la corrida.

### Reporter y comandos por feature

`vitest.config.js` registra `shared/reporters/file-reporter.js`, que escribe en el log el inicio de la corrida, el resultado de cada caso y el resumen final. El reporter también registra el detalle de cada fallo.

| Comando | Qué ejecuta |
|---|---|
| `npm test` | Toda la suite y el log |
| `npm run test:report` | Toda la suite, el log y `reports/results.json` |
| `npm run test:unit` | Todos los tests unitarios (`logger`, `RequestManager`, `schemas`) |
| `npm run test:coverage` | Unitarios con cobertura v8 (texto, HTML y cobertura) |
| `npm run test:ci` | Toda la suite con reporter JUnit y JSON (usado por CT) |
| `npm run test:logger` | Solo el test del logger |
| `npm run test:cards` | Solo Cards |
| `npm run test:checklists` | Solo Checklists |
| `npm run test:customfields` | Solo Custom Fields |
| `npm run test:lists` | Solo Lists |
| `npm run test:members` | Solo Members |
| `npm run test:tag -- <tag>` | Solo tests con el tag indicado |
| `npm run test:smoke` | Solo tests con tag `smoke` |
| `npm run test:regression` | Solo tests con tag `regression` |
| `npm run test:functional` | Solo tests con tag `functional` |
| `npm run test:negative` | Solo tests con tag `negative` |
| `npm run test:acceptance` | Solo tests con tag `acceptance` |
| `npm run lint` | Análisis estático con ESLint |
| `npm run test:tag -- "<expresión>"` | Tests que cumplan la expresión de tags |
| `npm run test:smoke` | Solo tests con tag `smoke` |
| `npm run test:regression` | Solo tests con tag `regression` |
| `npm run test:functional` | Solo tests con tag `functional` |
| `npm run test:negative` | Solo tests con tag `negative` |
| `npm run test:acceptance` | Solo tests con tag `acceptance` |
| `npm run test:coverage` | Tests unitarios con reporte de cobertura en `coverage/` |

La suite corre con `fileParallelism: false` para no agotar el cupo de tableros ni el límite de peticiones de Trello.

Además del log, `shared/reporters/html-reporter.js` genera `reports/html/index.html` (resumen, tabla por archivo y detalle de fallos) y Vitest escribe `reports/junit.xml`. Los reportes de cada corrida del laboratorio se guardan en `docs/lab5/run-N/` y se analizan en `docs/LAB5-CONTINUOUS-TESTING.md`.

## Integración continua con GitLab CI

El pipeline raíz (`.gitlab-ci.yml`) incluye dos configuraciones separadas:

- `.gitlab/ci/ci.yml`: pipeline **CI**, corre en MRs y `main`.
- `.gitlab/ci/ct.yml`: pipeline **CT**, corre en `main`, pipelines programados, manuales y `api`.

### Pipeline CI

| Job | Qué hace | Evidencia |
|---|---|---|
| `ci:lint` | `eslint . --max-warnings=0` y guard de archivos `*.test.js` vacíos | — |
| `ci:unit` | Tests de `tests/unit/` sin red ni credenciales reales | `reports/junit-unit.xml` |
| `ci:coverage` | Cobertura v8 del core (`shared/api`, `shared/core`, `shared/support`) | `coverage/html/index.html`, `coverage/cobertura-coverage.xml` |

### Pipeline CT

`ct:run` ejecuta la suite completa y genera la evidencia:

1. `npm run test:ci` → `reports/junit-integration.xml`, `reports/results.json`, `reports/html/index.html`.
2. Todo se registra en `reports/ct-run-<pipeline-id>.log` (con `key`/`token` redactados).

`ct:publish` agrupa la evidencia en `ct-artifacts/`, genera un `index.html` con enlaces y publica el artifact descargable.

### Variables de CI/CD

Las credenciales se configuran en *Settings → CI/CD → Variables* con los flags **Masked** y **Protected**:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `TRELLO_KEY` | Sí | API key de Trello |
| `TRELLO_TOKEN` | Sí | Token asociado a la API key |
| `TRELLO_ID_MEMBER` | No | Miembro usado por los tests de Members (`me` por defecto) |

La URL base por defecto vive en `shared/core/constants.js` (`TRELLO_API_BASE_URL`). Si se necesita apuntar a otro entorno, se define `TRELLO_BASE_URL` como variable de CI/CD.

El log de CT se filtra con `sed` para reemplazar cualquier `key`/`token` que aparezca en una URL por `[REDACTED]` antes de publicarse como artifact.

### Retención y evidencia

Los artifacts de CI y CT se retienen **4 semanas**. La evidencia final del Lab 5 se copia además en `docs/lab5/run-{1..5}/` para que no dependa de la retención de GitLab.

Para reproducir en local:

```bash
cd "src/Team 3"
mkdir -p reports logs
npm run test:unit
npm run test:coverage
npm run test:ci
```

> **Limitación conocida:** los tests de Custom Fields necesitan el Power-Up *Custom Fields* habilitado en el tablero, que depende del plan de Trello de la cuenta. Si el plan no lo incluye, la API responde `403 Custom Fields Power-Up disabled for board` y solo fallan esos casos; el resto de la suite no se ve afectado.

## Reglas de revisión de merge requests

Toda MR nueva usa la plantilla de `.gitlab/merge_request_templates/Default.md`.

- Dos aprobaciones como mínimo; quien abre el MR no puede aprobarlo.
- Al menos un revisor distinto de Maximo, para distribuir la carga.
- La evidencia se adjunta siempre, incluso en cambios de infraestructura: salida de la corrida, `logs/test-run.log` y `reports/results.json`.
- Un MR no mezcla infraestructura con casos de prueba nuevos.
- Todo cambio mecánico sobre archivos de otro integrante se anuncia en el MR y se pide revisión al dueño.

### Cobertura de código

`npm run test:coverage` genera el reporte con el proveedor v8 (`@vitest/coverage-v8`) sobre la capa `shared/`, en `coverage/index.html`. El job `unit` del pipeline publica el reporte y el porcentaje.