# Lab 5 - Continuous Testing

Documento de cierre del laboratorio. Mapea cada actividad del enunciado con su implementación, sus comandos y su evidencia.

> **Estado:** `main` en `d928e2a` (52 tests, 48 archivos) más los 5 tests de Custom Fields del [MR !28](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/28), que llevan la suite a **57 tests y 53 archivos**. Las cifras de tags y tests incluyen ese MR; la cobertura se mide solo sobre `shared/` y los archivos de test están excluidos del cálculo.

## Resumen

| Actividad | Estado | Evidencia |
|---|---|---|
| 1. Categorizar tests | ✅ | 53 archivos con tags nativos; filtros por feature y por tag; 5 corridas CT |
| 2. Pipeline CT + 5 reportes | ✅ | `ct:run` y `ct:publish`; 5 corridas con HTML y JUnit en `docs/lab5/run-1..5/` |
| 3. Refactoring / cobertura | ✅ | Fixes de la Actividad 2 y tests nuevos por feature: Cards 5, Checklists 5, Custom Fields 5, Lists 4, Members 5 |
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

`ci:coverage` ejecuta `test:coverage` con `--tagsFilter unit`: corre los 5 unitarios y reporta el resto como *skipped* (47 skipped sobre 52 casos en `main`; 52 skipped sobre 57 con el MR !28). Es el comportamiento esperado y no un fallo.

El guard de `ci:lint` evita que vuelva a ocurrir el fallo de `main` del pipeline `#3128859914`: cuatro archivos de Lists con 0 bytes provocaban `No test suite found in file`.

### CT

`ct:run` ejecuta:

1. `npm run test:ci` → `reports/junit-integration.xml`, `reports/results.json`, `reports/html/index.html`.
2. Todo se registra en `reports/ct-run-<pipeline>.log` con `key`/`token` redactados.

`ct:publish` agrupa la evidencia en `ct-artifacts/`, genera un `index.html` con enlaces y publica el artifact descargable. El job declara `reports:junit` para que la pestaña **Tests** del pipeline muestre los casos de la corrida (43 en la rama histórica, 52 en `main` y 57 con el MR !28).

## 2. Activity 1 - Categorizar tests

Tags nativos de Vitest declarados en `vitest.config.js` (`strictTags: true`):

| Tag | Archivos |
|---|---:|
| `smoke` | 8 |
| `regression` | 42 |
| `functional` | 28 |
| `negative` | 8 |
| `acceptance` | 16 |
| `unit` | 3 |

Los **53 archivos** tienen al menos un tag. Un archivo puede tener más de un tag, por eso la suma de la columna supera a 53. Comandos:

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

Evidencia de ejecución: las 5 corridas CT grupales de la sección 7 terminaron en **43/43** sobre la rama `fa3d4bd`; `main` cerró en **52/52** (`#3129213701`) y el MR !28 en **57/57** (`#3129404041`).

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
| Maximo Testa | Cards | 10 tests; suma 5 nuevos (`HLTC-006..010`) en el MR !25; descripciones y tags corregidos en #27 | ✅ |
| Mayoli Catari | Checklists | 10 tests; suma 5 nuevos (`HLTC-006..010`) | ✅ |
| Andreina Olivares | Custom Fields | 10 tests; suma 5 nuevos (`HLTC-006..010`) en el MR !28. Localmente el token no tiene el Power-Up y responde `403`; en CI las credenciales protegidas sí lo tienen | ✅ |
| Alejandra Valenzuela | Lists | 12 tests; suma 4 nuevos (`HLTC-007..010`); se eliminaron los 4 placeholders vacíos que ponían `main` en rojo | ✅ |
| Juan Peraza | Members | 10 tests; suma 5 nuevos (`HLTC-006..010`) en el MR !20 | ✅ |
| Equipo | Unitarios | 5 tests de `logger`, `request-manager` y `schemas` | ✅ |

La evidencia individual de cada corrida por feature está en `docs/lab5/<Nombre Apellido>/`; el índice y la convención están en [`lab5/README.md`](lab5/README.md).

## 4. Activity 3 - Refactoring y cobertura

La Actividad 2 tuvo observaciones (principalmente los placeholders vacíos de Lists). Se combinaron las dos vías: **fixes + 5 corridas verdes** y **tests nuevos por integrante**.

| Integrante | Feature | Tests actuales | Nuevos en Lab 5 | Evidencia |
|---|---|---:|---:|---|
| Maximo Testa | Cards | 10 | 5 (`HLTC-006..010`) | [MR !25](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/25) + #27 |
| Mayoli Catari | Checklists | 10 | 5 (`HLTC-006..010`) | MR !23 (`fd085b7`) |
| Andreina Olivares | Custom Fields | 10 | 5 (`HLTC-006..010`) | [MR !28](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/28) |
| Alejandra Valenzuela | Lists | 12 | 4 (`HLTC-007..010`) | [#26](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/26) |
| Juan Peraza | Members | 10 | 5 (`HLTC-006..010`) | [MR !20](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/20) (`86046ce`) |
| Equipo | Unitarios | 5 | 1 (`schemas.test.js`) | CI coverage |

No queda ningún feature pendiente de tests nuevos. Cada feature tiene además su carpeta de cinco corridas individuales cuando el integrante la agregó (Lists, Members y Custom Fields en el MR !28).

## 5. Activity 4 - Unit tests y coverage

`npm run test:coverage` ejecuta los unitarios con cobertura v8 sobre `shared/api`, `shared/core` y `shared/support`.

| Métrica | Valor |
|---|---:|
| Statements | 51.57% |
| Branches | 44.64% |
| Functions | 13.33% |
| Lines | 53.69% |

Medición de la última corrida en `main` (`#3129213701`, job `ci:coverage` `18466741558`). La cobertura se calcula solo sobre `shared/` y excluye `**/*.test.js`, así que agregar archivos de prueba no cambia el conjunto medido; el porcentaje puede variar si una corrida posterior ejercita líneas que antes no se cubrían.

Artefactos: `coverage/html/index.html`, `coverage/cobertura-coverage.xml` y `reports/junit-coverage.xml`.

## 6. Activity 5 - CI

El pipeline CI se ejecuta en cada MR y en cada cambio de `main`:

| Job | Qué valida |
|---|---|
| `ci:lint` | ESLint sin warnings y archivos de test no vacíos |
| `ci:unit` | Unitarios sin red |
| `ci:coverage` | Cobertura del core y reporte Cobertura |

Pipeline de referencia en `main` (commit `d928e2a`): [`#3129213701`](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129213701) (success).

| Job | ID | Enlace |
|---|---|---|
| `ci:lint` | 18466741556 | [job](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18466741556) (sin artifacts) |
| `ci:unit` | 18466741557 | [artifacts](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18466741557/artifacts/browse) |
| `ci:coverage` | 18466741558 | [artifacts](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18466741558/artifacts/browse) |

`ci:lint` no publica artifacts; por eso su enlace es al job y no a `artifacts/browse` (esa ruta devuelve 404). El MR !28 tiene además su propio pipeline [`#3129404041`](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129404041) en verde con 57/57.

## 7. Cinco corridas CT

| Run | Pipeline | Job `ct:publish` | Fecha (UTC) | Vitest | Evidencia |
|---|---|---|---|---|---|
| 1 | [#3129051288](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129051288) | [18465778587](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465778587/artifacts/browse) | 2026-11-29 15:33 | 43/43 | [run-1](lab5/run-1/) |
| 2 | [#3129056118](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129056118) | [18465803992](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465803992/artifacts/browse) | 2026-11-29 15:36 | 43/43 | [run-2](lab5/run-2/) |
| 3 | [#3129058660](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129058660) | [18465819596](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465819596/artifacts/browse) | 2026-11-29 15:38 | 43/43 | [run-3](lab5/run-3/) |
| 4 | [#3129061338](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129061338) | [18465835833](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465835833/artifacts/browse) | 2026-11-29 15:40 | 43/43 | [run-4](lab5/run-4/) |
| 5 | [#3129064245](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129064245) | [18465854185](https://gitlab.com/equipo38734546/equipo3-sqa3/-/jobs/18465854185/artifacts/browse) | 2026-11-29 15:43 | 43/43 | [run-5](lab5/run-5/) |

Las cinco corridas grupales se ejecutaron sobre la rama del MR `feat/lab5-completion` (`fa3d4bd`) con la configuración final (CT solo Vitest). Son **históricas** y no corresponden al código final: documentan la estabilidad del pipeline con 43 casos.

El avance posterior se ve en el historial de `main`:

| Pipeline | Commit | Tests |
|---|---|---|
| [#3129145495](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129145495) | `f31f1ae` | 48/48 |
| [#3129172457](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129172457) | `5eaad63` | 52/52 |
| [#3129213701](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3129213701) | `d928e2a` | 52/52 |

Para tener cinco corridas del código final, un Maintainer debe lanzar pipelines adicionales en `main` (sección 9) y ampliar esta tabla. La progresión por feature se complementa con las carpetas individuales: [`Alejandra Valenzuela`](lab5/Alejandra%20Valenzuela/LAB5-HTML-REPORTS-LIST.md) (40→45 tests, 4→0 fallos), [`Juan Peraza`](lab5/Juan%20Peraza/LAB5-HTML-REPORTS-MEMBERS.md) (10/10 en cinco corridas) y [Andreina Olivares Cabrera](https://gitlab.com/equipo38734546/equipo3-sqa3/-/merge_requests/28) (57/57 en cinco corridas, MR !28).

Cada `run-N` contiene `index.html`, `html/index.html`, `junit-integration.xml`, `results.json`, `test-run.log`, `ct-run-<pipeline>.log` y `README.md`. El artifact `ct-artifacts/` de `ct:publish` es la fuente descargable.

## 8. Incidencias y correcciones

1. **`main` en rojo (`#3128859914`):** cuatro archivos `HLTC-007..010` de Lists con 0 bytes. Vitest falló con `No test suite found in file`. Se eliminaron los placeholders y se agregó el guard en `ci:lint`.
2. **`main` en rojo otra vez (`#3129138288`):** el merge del MR !25 se hizo desde una rama desactualizada y reintrodujo los 4 archivos vacíos de Lists y la configuración CI anterior. Se corrigió al mergear #26 (Lists con tests reales) y #27.
3. **Custom Fields local vs CI:** el token local no tiene el Power-Up y responde `403`; en CI las credenciales protegidas sí lo tienen y los tests pasan.
4. **Secretos:** el log de CT se redacta con `sed` antes de publicarse; los artifacts no incluyen `TRELLO_KEY` ni `TRELLO_TOKEN`.
5. **Postman/Newman:** se retiró del CT porque duplicaba la suite de Vitest y aportaba 10.5 MB de reportes generados. La evidencia del lab son los HTML/JUnit de Vitest.

## 9. Cómo reproducir

```bash
cd "src/Team 3"
npm ci
npm run test:unit
npm run test:coverage
npm run test:ci
```

Por feature:

```bash
npm run test:cards
npm run test:checklists
npm run test:customfields   # requiere el Power-Up Custom Fields
npm run test:lists
npm run test:members
```

Para CT manual en `main` (requiere Maintainer y variables protegidas):

```bash
glab api -X POST "projects/:id/pipeline" -f ref=main
```

Repetir cinco veces y descargar el artifact de `ct:publish` de cada pipeline.
