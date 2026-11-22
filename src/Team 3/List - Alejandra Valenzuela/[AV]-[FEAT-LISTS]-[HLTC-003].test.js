import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createList } from "../shared/helpers.js";
import { useTempBoard } from "../shared/hooks.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-003]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-003";
const LIST_NAME = "ArchiveTestList";

describe(`${TEST_ID} Verificar que una petición PUT archive una lista (closed=true) @priority:medium @type:regression`, () => {
  // Precondición y limpieza: tablero aislado (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let listId;

  // Precondición propia: lista activa
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.closed).toBe(false);
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, listId });
  });

  it("archiva la lista y deja de aparecer entre las listas activas", async () => {
    // Acción
    const putRes = await requestManager.put(`lists/${listId}`, { closed: true });
    const archived = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, closed: archived.closed });

    // Validación independiente: GET de la lista + listas activas del tablero
    const getRes = await requestManager.get(`lists/${listId}`);
    const fetched = await getRes.json();
    const activeLists = await (await requestManager.get(`boards/${board.boardId}/lists`)).json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(archived.closed).toBe(true);
    expect(archived.name).toBe(LIST_NAME);

    // 3. Schema
    expect(listSchema.safeParse(archived).success).toBe(true);
    expect(listSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(listId);
    expect(fetched.idBoard).toBe(board.boardId);
    expect(fetched.closed).toBe(true);
    expect(activeLists.map((l) => l.id)).not.toContain(listId);
  });
});