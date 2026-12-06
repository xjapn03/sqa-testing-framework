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

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-003]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-003";
const LIST_NAME = "ArchiveTestList";
const ACTIVE = false;
const ARCHIVED = true;

describe(`${TEST_ID} Verificar que una petición PUT archive una lista (closed=true) @priority:medium @type:regression`, 
  { tags: ["functional", "regression"] },
  () => {
  // Precondición y limpieza: tablero aislado (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let listId;

  // Precondición propia: lista activa
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.closed).toBe(ACTIVE);
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, listId });
  });

  it("archiva la lista y deja de aparecer entre las listas activas", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.lists.byId(listId), { closed: ARCHIVED });
    const archived = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, closed: archived.closed });

    // Validación independiente: GET de la lista + listas activas del tablero
    const getRes = await requestManager.get(endpoints.lists.byId(listId));
    const fetched = await getRes.json();
    const activeLists = await (await requestManager.get(endpoints.boards.lists(board.boardId))).json();

    // 1. Status code
    expect(putRes.status).toBe(HTTP_STATUS.OK);
    expect(getRes.status).toBe(HTTP_STATUS.OK);

    // 2. Body
    expect(archived.closed).toBe(ARCHIVED);
    expect(archived.name).toBe(LIST_NAME);

    // 3. Schema
    assertSchema(listSchema, archived);
    assertSchema(listSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.id).toBe(listId);
    expect(fetched.idBoard).toBe(board.boardId);
    expect(fetched.closed).toBe(ARCHIVED);
    expect(activeLists.map((l) => l.id)).not.toContain(listId);
  });
});