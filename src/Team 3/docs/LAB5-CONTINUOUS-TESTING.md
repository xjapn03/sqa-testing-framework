# Lab 5 - Continuous Testing

Documento de cierre del laboratorio. Incluye la separacion CI/CT, los tags, la cobertura y las cinco corridas de CT con su evidencia.

## 1. Pipeline CI y CT

El `.gitlab-ci.yml` raiz incluye dos configuraciones:

- `.gitlab/ci/ci.yml`: pipeline **CI** en MR y `main`.
- `.gitlab/ci/ct.yml`: pipeline **CT** en `main`, schedule, web y api.

### CI

| Job | Salida |
|---|---|
| `ci:lint` | ESLint con `--max-warnings=0` y guard de archivos `*.test.js` vacios |
| `ci:unit` | `reports/junit-unit.xml` |
| `ci:coverage` | `coverage/html/index.html`, `coverage/cobertura-coverage.xml`, `reports/junit-coverage.xml` |

### CT

`ct:run` ejecuta:

1. `npm run test:ci` -> `junit-integration.xml`, `results.json`, `html/index.html`.
2. `newman run postman/QA3-Team3-Trello.postman_collection.json` -> `newman-<pipeline>.html` y `.xml`.
3. Todo se registra en `ct-run-<pipeline>.log`.

`ct:publish` agrupa la evidencia en `ct-artifacts/` y la expone como **Reporte CT**.

## 2. Tags

Tags nativos de Vitest declarados en `vitest.config.js`:

| Tag | Archivos |
|---|---:|
| `smoke` | 5 |
| `regression` | 31 |
| `functional` | 18 |
| `negative` | 6 |
| `acceptance` | 13 |
| `unit` | 3 |

Comandos: `npm run test:smoke`, `test:regression`, `test:functional`, `test:negative`, `test:acceptance`, `test:tag -- <tag>`.

## 3. Cobertura

`npm run test:coverage` genera el reporte para `shared/api`, `shared/core` y `shared/support`:

| Metrica | Valor |
|---|---:|
| Statements | 53.28% |
| Branches | 42.85% |
| Functions | 14.81% |
| Lines | 55.63% |

El job `ci:coverage` publica el HTML y el XML Cobertura.

## 4. Resultados de Vitest

Estado de la suite en las cinco corridas:

| Integrante | Feature | Tests | Fallos |
|---|---|---:|---:|
| Maximo Testa | Cards | 5 | 0 |
| Mayoli Catari | Checklists | 10 | 0 |
| Andreina Olivares | Custom Fields | 5 | 0 |
| Alejandra Valenzuela | Lists | 8 | 0 |
| Juan Peraza | Members | 10 | 0 |
| Equipo | Unitarios (`tests/unit`) | 5 | 0 |
| **Total** | | **43** | **0** |

Newman: 71 requests, 155 tests/assertions, 0 fallos en cada corrida.

## 5. Cinco corridas CT

Las cinco corridas se ejecutaron sobre la rama del MR `feat/lab5-completion`, commit `f7dc531`, antes del merge. Se habilito temporalmente CT en esa rama para usar las variables protegidas; la regla temporal se retiro en `4b15cdb`. Al mergear, `main` ejecuta el mismo CT con la configuracion final.

| Run | Pipeline | Fecha (UTC) | Vitest | Newman | Evidencia |
|---|---|---|---:|---:|---|
| 1 | [#3128968690](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3128968690) | 2026-11-29 14:41 | 43/43 | 155/155 | [run-1](lab5/run-1/) |
| 2 | [#3128972250](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3128972250) | 2026-11-29 14:43 | 43/43 | 155/155 | [run-2](lab5/run-2/) |
| 3 | [#3128977845](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3128977845) | 2026-11-29 14:47 | 43/43 | 155/155 | [run-3](lab5/run-3/) |
| 4 | [#3128982690](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3128982690) | 2026-11-29 14:50 | 43/43 | 155/155 | [run-4](lab5/run-4/) |
| 5 | [#3128986398](https://gitlab.com/equipo38734546/equipo3-sqa3/-/pipelines/3128986398) | 2026-11-29 14:52 | 43/43 | 155/155 | [run-5](lab5/run-5/) |

Cada carpeta contiene:

- `html/index.html`: reporte HTML de Vitest.
- `junit-integration.xml`: JUnit de Vitest.
- `newman-<pipeline>.html` y `newman-<pipeline>.xml`: reportes de Postman.
- `ct-run-<pipeline>.log`: log consolidado.
- `results.json`: resultados JSON de Vitest.
- `test-run.log`: log estructurado del framework.

## 6. Incidencias y correcciones

1. **`main` en rojo (#3128859914):** MR !22 dejo cuatro archivos `*HLTC-007..010*` de Lists con 0 bytes. Vitest fallo con `No test suite found in file`. Se eliminaron los placeholders; los tests nuevos quedan pendientes de Actividad 3. Se agrego un guard en `ci:lint` para detectar archivos vacios.
2. **Custom Fields local vs CI:** el token local no tiene el Power-Up y responde `403`; en CI las credenciales protegidas si lo tienen y los 5 tests pasan.
3. **Saved search:** el caso Postman de saved search se elimino porque la API responde `401 unauthorized feature requested`.
4. **Background de Members:** el request Postman apuntaba a `/home/juan/Pictures/trello-bg.png`; ahora usa `postman/fixtures/qa3-t3-background.png`.
5. **Secretos:** el environment Postman se versiona sin `key`/`token`; se inyectan desde CI y los reportes Newman/HTML/XML/log se redactan antes del artifact.

## 7. Como reproducir

```bash
cd "src/Team 3"
npm ci
npm run test:unit
npm run test:coverage
npm run test:ci
```

Para CT manual en `main`:

```bash
glab ci run -b main
```

Repetir cinco veces y descargar el artifact de `ct:publish` de cada pipeline.
