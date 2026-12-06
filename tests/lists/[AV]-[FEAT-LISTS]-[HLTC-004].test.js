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

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-004]";
const SOURCE_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-src";
const DEST_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-dest";
const LIST_NAME = "ListsTest";
const EXPECTED_CLOSED = false;

describe(`${TEST_ID} Verificar que una petición PUT mueva una lista a otro tablero @priority:medium @type:regression`, 
  { tags: ["functional", "regression"] },
  () => {
  // Precondición y limpieza: tablero origen y destino (hook común)
  const source = useTempBoard(TEST_ID, SOURCE_BOARD_PREFIX);
  const dest = useTempBoard(TEST_ID, DEST_BOARD_PREFIX);
  let listId;

  // Precondición propia: lista en el origen
  beforeAll(async () => {
    const list = await createList(source.boardId, LIST_NAME);
    expect(list.idBoard).toBe(source.boardId);
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, listId });
  });

  it("mueve la lista al tablero destino y ya no está en el origen", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.lists.byId(listId), { idBoard: dest.boardId });
    const moved = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, movedTo: dest.boardId });

    // Validación independiente: listas de ambos tableros
    const destRes = await requestManager.get(endpoints.boards.lists(dest.boardId));
    const sourceRes = await requestManager.get(endpoints.boards.lists(source.boardId));
    const destLists = await destRes.json();
    const sourceLists = await sourceRes.json();

    // 1. Status code
    expect(putRes.status).toBe(HTTP_STATUS.OK);
    expect(destRes.status).toBe(HTTP_STATUS.OK);
    expect(sourceRes.status).toBe(HTTP_STATUS.OK);

    // 2. Body
    expect(moved.idBoard).toBe(dest.boardId);
    expect(moved.name).toBe(LIST_NAME);
    expect(moved.closed).toBe(EXPECTED_CLOSED);

    // 3. Schema
    assertSchema(listSchema, moved);

    // 4. Integridad de datos
    expect(moved.id).toBe(listId);
    expect(destLists.find((l) => l.id === listId)?.name).toBe(LIST_NAME);
    expect(sourceLists.map((l) => l.id)).not.toContain(listId);
  });
});