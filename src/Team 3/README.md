# Team 3 - Automatización de API de Trello

Framework de pruebas automatizadas para la API REST de Trello, desarrollado por el Equipo 3 en la materia Ingeniería de Calidad de Software III.

- **Lenguaje:** JavaScript (Node 22/24, ESM)
- **Cliente HTTP:** [Ky](https://github.com/sindresorhus/ky)
- **Test runner:** [Vitest](https://vitest.dev)
- **Validación de schemas:** [Zod](https://zod.dev)

## Integrantes y módulos

| Integrante | Módulo | Carpeta |
|---|---|---|
| Maximo Testa | Cards | `Card - Maximo Testa` |
| Mayoli Catari | Checklist | `Checklist -Mayoli Catari` |
| Andreina Olivares | Custom Fields | `Custom Fields - Andreina Olivares` |
| Alejandra Valenzuela | List | `List - Alejandra Valenzuela` |
| Juan Peraza | Members | `Members - Juan Peraza` |

## Requisitos

- Node.js 22 o superior
- Una API key y un token de Trello (https://trello.com/power-ups/admin)
- El ID de una lista de un tablero de pruebas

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
| `TRELLO_ID_LIST` | ID de la lista del tablero de pruebas donde se crean las tarjetas |
| `TRELLO_ID_MEMBER` | ID o alias del miembro para los tests de Members (opcional, por defecto `me`) |
| `LOG_LEVEL` | Nivel mínimo del log: `debug`, `info`, `warn` o `error` (opcional, por defecto `info`) |
| `LOG_FILE` | Ruta del archivo de log (opcional, por defecto `logs/test-run.log`) |

> **Importante:** el archivo `.env` no se sube nunca al repositorio (está en `.gitignore`). Si una credencial se expone, hay que revocarla y generar una nueva.

## Estructura del proyecto

```
src/Team 3/
├─ shared/                       Código común a todos los integrantes
│  ├─ config.js                  Lee y valida las variables de entorno
│  ├─ RequestManager.js          Singleton de peticiones HTTP con Ky
│  ├─ RequestManager.test.js     Test de identidad del singleton
│  ├─ logger.js                  Logger a archivo con redacción de secretos
│  ├─ reporters/
│  │  └─ file-reporter.js        Reporter de Vitest que escribe en el log
│  ├─ schemas.js                 Schemas Zod por entidad
│  ├─ test-data.js               Fixtures compartidos (Members)
│  └─ helpers.js                 Crear/borrar datos para hooks (cards, labels)
├─ Card - Maximo Testa/
├─ Checklist - Mayoli Catari/
├─ Custom Fields - Andreina Olivares/
├─ List - Alejandra Valenzuela/
├─ Members - Juan Peraza/
├─ logs/                         Generado por las corridas (no se versiona)
├─ .env.example
├─ package.json
├─ vitest.config.js
└─ README.md
```

Cada carpeta de integrante contiene un archivo por caso de prueba: `HLTC-00X.test.js`.

### Casos de Members

| Caso | Endpoint | Qué valida |
|---|---|---|
| HLTC-001 | `GET /members/{id}` | Perfil con campos seleccionados y consistencia entre `me` y el id |
| HLTC-002 | `POST/GET/DELETE /members/{id}/boardStars` | Ciclo de vida de un board star |
| HLTC-003 | `PUT /members/{id}` sin token | Rechazo 400 y perfil sin cambios |
| HLTC-004 | `POST/GET/DELETE /members/{id}/boardBackgrounds` | Subida multipart de un PNG 64x64 |
| HLTC-005 | `GET /members/{id}/boards` | Tableros abiertos, schema y tablero aislado incluido |

La creación de saved searches responde `401 unauthorized feature requested` con la API key actual; por eso HLTC-001 valida la lectura del perfil y HLTC-003 la actualización rechazada sin token.

## Convenciones

### Nombre de los tests

```
[MT]-[FEAT-<MÓDULO>]-[HLTC-00X] <descripción clara del comportamiento> @priority:<high|medium|low> @type:<tipo>
```

Ejemplo:

```
[MT]-[FEAT-CARDS]-[HLTC-005] Verificar que una petición DELETE elimine permanentemente la tarjeta @priority:high @type:acceptance
```

### Estructura de cada test

Todos los tests siguen el mismo patrón **precondición → acción → validación → limpieza**:

| Etapa | Dónde se implementa |
|---|---|
| Precondición | `beforeAll` (usando `shared/helpers.js`) |
| Acción y validación | `it(...)` |
| Limpieza | `afterAll` |

### Las 4 verificaciones por test

Cada test valida, como mínimo:

1. **Status code** de la respuesta.
2. **Body**: campos y valores esperados.
3. **Schema**: estructura completa validada con Zod.
4. **Integridad de datos**: los datos enviados coinciden con los devueltos (o con un GET posterior).

### Cliente HTTP: RequestManager

Todas las peticiones pasan por `shared/RequestManager.js`, que es un singleton:

```javascript
import { RequestManager } from "../shared/RequestManager.js";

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
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import { createCard, deleteCard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-00X] <título> @priority:high @type:functional", () => {
  let card;

  beforeAll(async () => {
    card = await createCard(); // precondición
  });

  afterAll(async () => {
    await deleteCard(card.id); // limpieza
  });

  it("acción y validación", async () => {
    const res = await requestManager.get(`cards/${card.id}`);
    const body = await res.json();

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
6. Es autocontenido: crea sus propias precondiciones (tarjeta, label, etc.) y limpia los datos al finalizar.
7. Tiene tags de prioridad y tipo en el nombre, y el reporte de ejecución está adjunto al Pull Request.
8. El nuevo test pasa, o falla con un issue reportado, y los tests anteriores siguen pasando sin romperse.
9. Si la implementación es nueva, está documentada en este README, con diagrama mermaid cuando corresponda.
10. Los cambios son aprobados por al menos dos integrantes del equipo.

## Flujo de trabajo con Git

- La rama `main` está protegida: no se hace push directo.
- Cada cambio se hace en una rama propia: `feat/<modulo>-<descripcion>` (ejemplo: `feat/cards-hltc-001`).
- Se abre un Pull Request con el reporte de tests adjunto y se requieren 2 aprobaciones antes del merge.
- Commits con formato [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `chore:`, `test:`.

### Analisis de codigo con ESLint

Se implemento ESLint para revisar la calidad del codigo JavaScript y detectar posibles errores, como variables no utilizadas.

Para ejecutar el analisis:

```bash
npm run lint
```

La configuracion esta en `eslint.config.js`.

### Variables de configuracion

Se revisaron los valores hardcoded del proyecto. Las credenciales, la URL base de Trello y el ID de la lista se obtienen mediante variables de entorno desde `shared/config.js`.

Las variables obligatorias son `TRELLO_KEY`, `TRELLO_TOKEN` y `TRELLO_ID_LIST`. `TRELLO_BASE_URL` es opcional y usa `https://api.trello.com/1` si no se define.

El archivo `.env.example` sirve como referencia para configurar el entorno. Las credenciales reales deben mantenerse en `.env`, sin subirlas al repositorio.

### Logger de archivo

Cada corrida agrega entradas en formato JSON Lines a `logs/test-run.log`:

```json
{"timestamp":"2026-11-19T18:55:00.000Z","level":"info","message":"suite:start","meta":{"files":26}}
{"timestamp":"2026-11-19T18:55:01.000Z","level":"info","message":"test:result","meta":{"file":"shared/logger.test.js","name":"logger > ...","state":"passed","duration":4}}
{"timestamp":"2026-11-19T18:55:01.500Z","level":"info","message":"request","meta":{"method":"GET","path":"members/me","status":200,"duration":120,"auth":true}}
{"timestamp":"2026-11-19T18:55:02.000Z","level":"info","message":"suite:end","meta":{"files":26,"total":23,"passed":19,"failed":3,"skipped":1,"duration":6100}}
```

- Niveles disponibles: `debug`, `info`, `warn` y `error`; se filtran con `LOG_LEVEL`.
- La ruta se puede cambiar con `LOG_FILE`.
- Las claves `key`, `token`, `apiKey`, `accessToken`, `authorization`, `password` y `secret` se escriben como `[REDACTED]`.
- El módulo `shared/logger.js` no usa `console`.
- `logs/` está en `.gitignore`: el archivo es un artefacto local de la corrida.

### Reporter y comandos por feature

`vitest.config.js` registra `shared/reporters/file-reporter.js`, que escribe en el log el inicio de la corrida, el resultado de cada caso y el resumen final. El reporter tambien registra el detalle de cada fallo.

| Comando | Qué ejecuta |
|---|---|
| `npm test` | Toda la suite y el log |
| `npm run test:report` | Toda la suite, el log y `reports/results.json` |
| `npm run test:logger` | Solo el test del logger |
| `npm run test:cards` | Solo Cards |
| `npm run test:checklists` | Solo Checklists |
| `npm run test:customfields` | Solo Custom Fields |
| `npm run test:lists` | Solo Lists |
| `npm run test:members` | Solo Members |

La suite corre con `fileParallelism: false` para no agotar el cupo de tableros ni el limite de peticiones de Trello.

## Reglas de revisión de merge requests

Toda MR nueva usa la plantilla de `.gitlab/merge_request_templates/Default.md`.

- Dos aprobaciones como mínimo; quien abre el MR no puede aprobarlo.
- Al menos un revisor distinto de Maximo, para distribuir la carga.
- La evidencia se adjunta siempre, incluso en cambios de infraestructura: salida de la corrida, `logs/test-run.log` y `reports/results.json`.
- Un MR no mezcla infraestructura con casos de prueba nuevos.
- Todo cambio mecánico sobre archivos de otro integrante se anuncia en el MR y se pide revisión al dueño.
