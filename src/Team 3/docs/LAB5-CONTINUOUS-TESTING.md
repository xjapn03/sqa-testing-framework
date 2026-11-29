# Lab 5 - Continuous Testing

Documento de cierre del laboratorio. Mapea cada actividad del enunciado con su implementación, sus comandos y su evidencia.

## Resumen

| Actividad | Estado | Evidencia |
|---|---|---|
| 1. Categorizar tests | ✅ | 39 archivos con tags nativos; filtros por feature y por tag; 5 corridas secuenciales |
| 2. Pipeline CT + 5 reportes | ✅ | `ct:run` y `ct:publish`; 5 corridas con HTML y JUnit en `docs/lab5/run-1..5/` |
| 3. Refactoring / cobertura | ⚠️ | Fixes de la Actividad 2 + 5 corridas verdes; Cards suma 5 tests nuevos en el MR !25. Lists, Custom Fields, Checklists y Members: ver tabla por integrante |
| 4. Unit tests + coverage | ✅ | 3 archivos unitarios, 5 tests; cobertura v8 del core con HTML y Cobertura |
| 5. CI | ✅ | `ci:lint`, `ci:unit` y `ci:coverage` en MR y `main` |

## 1. Pipeline CI y CT

El `.gitlab-ci.yml` raíz incluye dos configuraciones:

- `.gitlab/ci/ci.yml`: pipeline **CI** en MR y `main`.
- `.gitlab/ci/ct.yml`: pipeline **CT** en `main` (push, schedule, web y api).

### CI

| Job | Salida |
|---|---|
| `ci:lint` | ESLint con `--max-warnings=0` y guard de archivos `*.test.js` vacíos |
| `ci:unit` | `reports/junit-unit.xml` |
| `ci:coverage` | `coverage/html/index.html`, `coverage/cobertura-coverage.xml`, `reports/junit-coverage.xml` |

El guard de `ci:lint` evita que vuelva a ocurrir el fallo de `main` del pipeline `#3128859914`: cuatro archivos de Lists con 0 bytes provocaban `No test suite found in file`.

### CT

`ct:run` ejecuta:

1. `npm run test:ci` → `reports/junit-integration.xml`, `reports/results.json`, `reports/html/index.html`.
2. Todo se registra en `reports/ct-run-<pipeline>.log` con `key`/`token` redactados.

`ct:publish` agrupa la evidencia en `ct-artifacts/`, genera un `index.html` con enlaces y publica el artifact descargable. El job declara `reports:junit` para que la pestaña **Tests** del pipeline muestre los 43 casos.

## 2. Activity 1 - Categorizar tests

Tags nativos de Vitest declarados en `vitest.config.js` (`strictTags: true`):

| Tag | Archivos |
|---|---:|
| `smoke` | 5 |
| `regression` | 31 |
| `functional` | 18 |
| `negative` | 6 |
| `acceptance` | 13 |
| `unit` | 3 |

Los 39 archivos tienen al menos un tag. Comandos:

```bash
npm run test:smoke
npm run test:regression
npm run test:functional
npm run test:negative
npm run test:acceptance
npm run test:tag -- <tag>
```

Filtros por feature:

```bash
npm run test:cards
npm run test:checklists
npm run test:customfields
npm run test:lists
npm run test:members
```

Evidencia de ejecución secuencial: las 5 corridas CT de la sección 7 terminaron con 43/43 tests y 39/39 archivos.

## 3. Activity 2 - Pipeline CT y reportes

Cada corrida genera:

- `html/index.html`: reporte HTML de Vitest.
- `junit-integration.xml`: JUnit de Vitest.
- `results.json`: resultados JSON.
- `test-run.log`: log estructurado del framework.
- `ct-run-<pipeline>.log`: log consolidado del job.
- `README.md`: commit, pipeline y fecha de la corrida.

La tabla de las 5 corridas está en la sección 7.

### Observaciones por integrante

| Integrante | Feature | Observación | Estado |
|---|---|---|---|
| Maximo Testa | Cards | Sin fallos en la suite; además suma 5 tests nuevos en el MR !25 | ✅ |
| Mayoli Catari | Checklists | Sin fallos | ✅ |
| Andreina Olivares | Custom Fields | Localmente el token no tiene el Power-Up y responde `403`; en CI las credenciales protegidas sí lo tienen y pasan los 5 tests | ✅ en CI |
| Alejandra Valenzuela | Lists | Cuatro placeholders vacíos (`HLTC-007..010`) hacían fallar `main`; se eliminaron y la suite quedó verde con 8 tests | ✅ fix |
| Juan Peraza | Members | Sin fallos; 10 tests | ✅ |
| Equipo | Unitarios | 5 tests de `logger`, `request-manager` y `schemas` | ✅ |

## 4. Activity 3 - Refactoring y cobertura

La Actividad 2 tuvo observaciones (principalmente los placeholders vacíos de Lists). Se eligió la vía de **fixes + 5 corridas sin problemas** que admite la rúbrica. Además, Cards suma 5 tests nuevos en el MR !25.

| Integrante | Feature | Tests actuales | Nuevos en Lab 5 | Fix / observación | Evidencia |
|---|---|---:|---:|---|---|
| Maximo Testa | Cards | 10 (con MR !25) | 5 (`HLTC-006..010`) | Sin fallos | MR !25 |
| Mayoli Catari | Checklists | 10 | 0 | Sin fallos | CT |
| Andreina Olivares | Custom Fields | 5 | 0 | `403` local por Power-Up; pasa en CI | CT |
| Alejandra Valenzuela | Lists | 8 | 0 | Se eliminaron 4 placeholders vacíos; pendiente implementar `HLTC-007..010` | CT |
| Juan Peraza | Members | 10 | 0 | Sin fallos | CT |
| Equipo | Unitarios | 5 | 1 (`schemas.test.js`) | Cobertura del core | CI coverage |

> **Pendiente si el docente exige la otra vía de la rúbrica:** agregar 3 a 5 tests nuevos por integrante en Lists, Custom Fields, Checklists y Members. Hoy la evidencia principal es la vía de fixes + 5 corridas verdes.

## 5. Activity 4 - Unit tests y coverage

`npm run test:coverage` ejecuta los unitarios con cobertura v8 sobre `shared/api`, `shared/core` y `shared/support`.

| Métrica | Valor |
|---|---:|
| Statements | 53.28% |
| Branches | 44.64% |
| Functions | 14.81% |
| Lines | 55.63% |

Artefactos: `coverage/html/index.html`, `coverage/cobertura-coverage.xml` y `reports/junit-coverage.xml`.

## 6. Activity 5 - CI

El pipeline CI se ejecuta en cada MR y en cada cambio de `main`:

| Job | Qué valida |
|---|---|
| `ci:lint` | ESLint sin warnings y archivos de test no vacíos |
| `ci:unit` | Unitarios sin red |
| `ci:coverage` | Cobertura del core y reporte Cobertura |

Pipeline de referencia del MR (commit `6562393`): [`#3129068862`](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129068862) (success).

| Job | ID | Artifacts |
|---|---|---|
| `ci:lint` | 18465884852 | [browse](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465884852/artifacts/browse) |
| `ci:unit` | 18465884853 | [browse](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465884853/artifacts/browse) |
| `ci:coverage` | 18465884854 | [browse](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465884854/artifacts/browse) |

## 7. Cinco corridas CT

| Run | Pipeline | Job `ct:publish` | Fecha (UTC) | Vitest | Evidencia |
|---|---|---|---|---|---|
| 1 | [#3129051288](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129051288) | [18465778587](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465778587/artifacts/browse) | 2026-11-29 15:33 | 43/43 | [run-1](lab5/run-1/) |
| 2 | [#3129056118](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129056118) | [18465803992](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465803992/artifacts/browse) | 2026-11-29 15:36 | 43/43 | [run-2](lab5/run-2/) |
| 3 | [#3129058660](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129058660) | [18465819596](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465819596/artifacts/browse) | 2026-11-29 15:38 | 43/43 | [run-3](lab5/run-3/) |
| 4 | [#3129061338](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129061338) | [18465835833](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465835833/artifacts/browse) | 2026-11-29 15:40 | 43/43 | [run-4](lab5/run-4/) |
| 5 | [#3129064245](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129064245) | [18465854185](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465854185/artifacts/browse) | 2026-11-29 15:43 | 43/43 | [run-5](lab5/run-5/) |

Las cinco corridas se ejecutaron sobre la rama del MR `feat/lab5-completion` (`fa3d4bd`), con la configuración final (CT solo Vitest). `main` está protegida para **Maintainers**; al mergear, el push a `main` dispara el mismo `ct:run`/`ct:publish`. Para dejar 5 corridas en `main`, un Maintainer debe lanzar los 5 pipelines (ver sección 9) y reemplazar los links de esta tabla.

Cada `run-N` contiene `html/index.html`, `junit-integration.xml`, `results.json`, `test-run.log`, `ct-run-<pipeline>.log` y `README.md`. El artifact `ct-artifacts/` de `ct:publish` es la fuente descargable.

## 8. Incidencias y correcciones

1. **`main` en rojo (`#3128859914`):** cuatro archivos `HLTC-007..010` de Lists con 0 bytes. Vitest falló con `No test suite found in file`. Se eliminaron los placeholders y se agregó el guard en `ci:lint`.
2. **Custom Fields local vs CI:** el token local no tiene el Power-Up y responde `403`; en CI las credenciales protegidas sí lo tienen y los 5 tests pasan.
3. **Secretos:** el log de CT se redacta con `sed` antes de publicarse; los artifacts no incluyen `TRELLO_KEY` ni `TRELLO_TOKEN`.
4. **Postman/Newman:** se retiró del CT porque duplicaba la suite de Vitest y aportaba 10.5 MB de reportes generados. La evidencia del lab son los HTML/JUnit de Vitest.

## 9. Cómo reproducir

```bash
cd "src/Team 3"
npm ci
npm run test:unit
npm run test:coverage
npm run test:ci
```

Para CT manual en `main` (requiere Maintainer y variables protegidas):

```bash
glab api -X POST "projects/:id/pipeline" -f ref=main
```

Repetir cinco veces y descargar el artifact de `ct:publish` de cada pipeline.
