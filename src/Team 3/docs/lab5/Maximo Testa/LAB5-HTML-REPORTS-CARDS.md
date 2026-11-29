# Corridas - Feature Cards

Evidencia individual de las corridas de la feature **Cards** (`tests/cards`), ejecutadas con la suite completa.

## Alcance

- Feature: Cards.
- Casos: `HLTC-001` a `HLTC-010` (10 archivos, 10 tests).

Cada corrida deja en su carpeta:

- `index.html`: reporte HTML de Vitest de esa corrida.
- `junit-integration.xml`: JUnit de la corrida (suite completa).

## Comando utilizado

```bash
cd "src/Team 3"
npm run test:ci
```

## Corridas

| Run | Inicio (UTC) | Duración | Tests | Fallos | Evidencia |
|---|---|---:|---:|---:|---|
| 1 | 2026-11-23 22:09:49 | 69.54 s | 30 | 0 | [run-1](run-1/index.html) |
| 2 | 2026-11-29 19:58:04 | 125.68 s | 52 | 0 | [run-2](run-2/index.html) |
| 3 | 2026-11-29 21:54:16 | 114.98 s | 66 | 9 | [run-3](run-3/index.html) |
| 4 | <...> | <...> | <...> | <...> | [run-4](run-4/index.html) |
| 5 | 2026-11-29 22:15:29 | <...> | 57 | 0 | [run-5](run-5/index.html) |

(La corrida numero 4 no guardo correctamente sus inicios y finales)

## Casos ejecutados

| Caso | Tipo | Descripción | Resultado |
|---|---|---|---|
| HLTC-001 | acceptance | Creación de una tarjeta con POST y consulta posterior | Pass |
| HLTC-002 | acceptance | Actualización de nombre y descripción con PUT | Pass |
| HLTC-003 | acceptance, functional | Vinculación de una label a una tarjeta | Pass |
| HLTC-004 | negative, validation | POST sin `idList` rechazado con 400 y sin tarjeta creada | Pass |
| HLTC-005 | acceptance | Eliminación permanente de una tarjeta con DELETE | Pass |
| HLTC-006 | functional | Desvinculación de una label sin eliminar tarjeta ni label | Pass |
| HLTC-007 | functional | Copia de una tarjeta con `idCardSource` | Pass |
| HLTC-008 | functional | Asignación de un miembro a una tarjeta | Pass |
| HLTC-009 | functional | Movimiento de una tarjeta entre listas del mismo tablero | Pass |
| HLTC-010 | functional, acceptance | Ciclo de vida de un comentario (crear, editar y eliminar) | Pass |

Los diez casos verifican status code, body, schema e integridad de datos.

## Progreso del feature

| Momento | Casos | Evidencia |
|---|---:|---|
| Inicio del laboratorio | 5 (`HLTC-001..005`) | `tests/cards` |
| <MR o commit de HLTC-006..010> | +5 (`HLTC-006..010`) | `tests/cards` |
| `main` actual | 10 | estas corridas |