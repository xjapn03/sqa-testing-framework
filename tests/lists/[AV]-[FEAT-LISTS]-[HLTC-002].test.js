import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { listSchema } from "../../shared/core/schemas.js";
import { createList } from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-002]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-002";
const ORIGINAL_LIST_NAME = "QA Original List";
const NEW_LIST_NAME = "Renamed QA List";
const EXPECTED_CLOSED = false;

describe(`${TEST_ID} Verificar que una petición PUT renombre una lista existente @priority:medium @type:regression`, 
  { tags: ["functional", "regression"] },
  () => {
  // Precondición y limpieza: tablero aislado (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let listId;

  // Precondición propia: lista base
  beforeAll(async () => {
    const list = await createList(board.boardId, ORIGINAL_LIST_NAME);
    expect(list.id).toBeTruthy();
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, listId });
  });

  it("renombra la lista y el nuevo nombre se refleja en el tablero", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.lists.byId(listId), { name: NEW_LIST_NAME });
    const updated = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, newName: NEW_LIST_NAME });

    // Validación independiente: listas del tablero
    const listsRes = await requestManager.get(endpoints.boards.lists(board.boardId));
    const lists = await listsRes.json();
    const found = lists.find((l) => l.id === listId);

    // 1. Status code
    expect(putRes.status).toBe(HTTP_STATUS.OK);
    expect(listsRes.status).toBe(HTTP_STATUS.OK);

    // 2. Body
    expect(updated.name).toBe(NEW_LIST_NAME);
    expect(updated.closed).toBe(EXPECTED_CLOSED);

    // 3. Schema
    assertSchema(listSchema, updated);

    // 4. Integridad de datos
    expect(updated.id).toBe(listId);
    expect(found).toBeDefined();
    expect(found.name).toBe(NEW_LIST_NAME);
  });
});