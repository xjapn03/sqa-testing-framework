# Corridas - Feature Members

Evidencia individual de las cinco corridas de la feature **Members** (`tests/members`), ejecutadas sobre `main` (`d928e2a`, 2026-11-29).

## Alcance

- Feature: Members.
- Casos: `HLTC-001` a `HLTC-010` (10 archivos, 10 tests).
- Resultado: **10/10 tests aprobados en las cinco corridas**, sin fallos ni tests omitidos.

Cada corrida deja en su carpeta:

- `index.html`: reporte HTML de Vitest de esa corrida.
- `junit-members.xml`: JUnit de la corrida (solo Members).
- `results-members.json`: resultados en JSON.
- `test-run.log`: log del reporter del proyecto.

## Comando utilizado

```bash
cd "src/Team 3"
npx vitest run tests/members \
  --reporter=default \
  --reporter=./shared/reporters/file-reporter.js \
  --reporter=./shared/reporters/html-reporter.js \
  --reporter=junit --reporter=json \
  --outputFile.junit=reports/junit-members.xml \
  --outputFile.json=reports/results-members.json
```

> Las corridas se ejecutaron con el filtro `tests/members` para que la evidencia sea exclusiva del feature. La suite completa (52 tests) incluye Custom Fields, que en local responde `403` porque el token no tiene el Power-Up habilitado; ese comportamiento ya está documentado como limitación del entorno y no afecta a Members.

## Corridas

| Run | Inicio (UTC) | Fin (UTC) | Duración (JUnit) | Tests | Fallos | Evidencia |
|---|---|---|---:|---:|---:|---|
| 1 | 2026-11-29 19:48:26 | 2026-11-29 19:48:44 | 12.21 s | 10/10 | 0 | [run-1](run-1/index.html) |
| 2 | 2026-11-29 19:48:48 | 2026-11-29 19:49:05 | 11.78 s | 10/10 | 0 | [run-2](run-2/index.html) |
| 3 | 2026-11-29 19:49:09 | 2026-11-29 19:49:27 | 11.74 s | 10/10 | 0 | [run-3](run-3/index.html) |
| 4 | 2026-11-29 19:49:31 | 2026-11-29 19:49:49 | 12.31 s | 10/10 | 0 | [run-4](run-4/index.html) |
| 5 | 2026-11-29 19:49:53 | 2026-11-29 19:50:13 | 14.55 s | 10/10 | 0 | [run-5](run-5/index.html) |

Cada corrida se hizo sobre el mismo commit (`d928e2a`) y con la misma configuración; las cinco terminaron en verde.

## Casos ejecutados

| Caso | Tipo | Descripción | Resultado |
|---|---|---|---|
| HLTC-001 | smoke | Consulta del perfil del miembro con los campos solicitados | Pass |
| HLTC-002 | acceptance | Ciclo de vida de un board star (crear, consultar y eliminar) | Pass |
| HLTC-003 | negative | Actualizar el miembro sin token es rechazado y el perfil no cambia | Pass |
| HLTC-004 | acceptance | Subida de un background de tablero y aparición en el listado | Pass |
| HLTC-005 | functional | Tableros abiertos del miembro | Pass |
| HLTC-006 | functional | Tableros cerrados del miembro | Pass |
| HLTC-007 | negative | Actualizar el miembro con token inválido es rechazado y el perfil no cambia | Pass |
| HLTC-008 | negative | Borrado idempotente de un star inexistente y rechazo de un id malformado | Pass |
| HLTC-009 | functional | Backgrounds custom vs default y rechazo de un filtro inválido | Pass |
| HLTC-010 | functional | Tableros favoritos (`filter=starred`) antes y después de borrar el star | Pass |

Los diez casos verifican status code, body e integridad de datos; nueve validan además el schema con Zod (`HLTC-003` es negativo y valida el rechazo).

## Progreso del feature

| Momento | Casos | Evidencia |
|---|---:|---|
| Inicio del laboratorio | 5 (`HLTC-001..005`) | `tests/members` |
| MR !20 (`86046ce`, merge `f2a83ae8`, 2026-11-27) | +5 (`HLTC-006..010`) | `tests/members` |
| `main` actual | 10 | estas cinco corridas |

Las cinco corridas son de estabilidad sobre el estado final de la feature; el crecimiento de 5 a 10 casos está en el MR !20 y se refleja en la línea de tiempo del documento grupal.
