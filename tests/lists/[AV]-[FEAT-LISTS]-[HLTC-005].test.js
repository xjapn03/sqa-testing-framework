import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { listSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchemaInvalid } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-005]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-005";
const INVALID_LIST_NAME = "Invalid List";
const EXPECTED_LISTS_COUNT = 0;

describe(`${TEST_ID} Verificar que una petición POST sin datos obligatorios sea rechazada con 400 @priority:high @type:negative`, 
  { tags: ["negative", "regression"] },
  () => {
  // Precondición y limpieza: tablero aislado y vacío (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  const cases = [
    { title: "sin name", params: () => ({ idBoard: board.boardId }) },
    { title: "sin idBoard", params: () => ({ name: INVALID_LIST_NAME }) },
    { title: "sin name ni idBoard", params: () => ({}) },
  ];

  it.each(cases)("rechaza crear una lista $title", async ({ title, params }) => {
    // Acción
    const res = await requestManager.post(endpoints.lists.root, params());
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = text; }
    logger.info("test:action", { test: TEST_ID, case: title, status: res.status });

    // Validación independiente: el tablero sigue sin listas
    const listsRes = await requestManager.get(endpoints.boards.lists(board.boardId));
    const lists = await listsRes.json();

    // 1. Status code
    expect(res.status).toBe(HTTP_STATUS.BAD_REQUEST);

    // 2. Body: trae información del error
    expect(text.length).toBeGreaterThan(0);

    // 3. Schema: la respuesta NO es una lista válida
    assertSchemaInvalid(listSchema, body);

    // 4. Integridad de datos
    expect(listsRes.status).toBe(HTTP_STATUS.OK);
    expect(lists).toHaveLength(EXPECTED_LISTS_COUNT);
  });
});