import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, createList, deleteBoard } from "../shared/helpers.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-002]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-002";
const ORIGINAL_LIST_NAME = "QA Original List";
const NEW_LIST_NAME = "Renamed QA List";

describe(`${TEST_ID} Verificar que una petición PUT renombre una lista existente @priority:medium @type:regression`, () => {
  let boardId;
  let listId;

  // Precondición: tablero aislado + lista base
  beforeAll(async () => {
    const board = await createBoard(`${BOARD_NAME_PREFIX}-${Date.now()}`);
    boardId = board.id;
    const list = await createList(boardId, ORIGINAL_LIST_NAME);
    expect(list.id).toBeTruthy();
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, boardId, listId });
  });

  // Limpieza
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
    logger.info("test:cleanup", { test: TEST_ID, boardId });
  });

  it("renombra la lista y el nuevo nombre se refleja en el tablero", async () => {
    // Acción
    const putRes = await requestManager.put(`lists/${listId}`, { name: NEW_LIST_NAME });
    const updated = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, newName: NEW_LIST_NAME });

    // Validación independiente: listas del tablero
    const listsRes = await requestManager.get(`boards/${boardId}/lists`);
    const lists = await listsRes.json();
    const found = lists.find((l) => l.id === listId);

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(listsRes.status).toBe(200);

    // 2. Body
    expect(updated.name).toBe(NEW_LIST_NAME);
    expect(updated.closed).toBe(false);

    // 3. Schema
    expect(listSchema.safeParse(updated).success).toBe(true);

    // 4. Integridad de datos
    expect(updated.id).toBe(listId);
    expect(found).toBeDefined();
    expect(found.name).toBe(NEW_LIST_NAME);
  });
});