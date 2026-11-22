import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createList } from "../shared/helpers.js";
import { useTempBoard } from "../shared/hooks.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-004]";
const SOURCE_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-src";
const DEST_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-dest";
const LIST_NAME = "ListsTest";

describe(`${TEST_ID} Verificar que una petición PUT mueva una lista a otro tablero @priority:medium @type:regression`, () => {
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
    const putRes = await requestManager.put(`lists/${listId}`, { idBoard: dest.boardId });
    const moved = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, movedTo: dest.boardId });

    // Validación independiente: listas de ambos tableros
    const destRes = await requestManager.get(`boards/${dest.boardId}/lists`);
    const sourceRes = await requestManager.get(`boards/${source.boardId}/lists`);
    const destLists = await destRes.json();
    const sourceLists = await sourceRes.json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(destRes.status).toBe(200);
    expect(sourceRes.status).toBe(200);

    // 2. Body
    expect(moved.idBoard).toBe(dest.boardId);
    expect(moved.name).toBe(LIST_NAME);
    expect(moved.closed).toBe(false);

    // 3. Schema
    expect(listSchema.safeParse(moved).success).toBe(true);

    // 4. Integridad de datos
    expect(moved.id).toBe(listId);
    expect(destLists.find((l) => l.id === listId)?.name).toBe(LIST_NAME);
    expect(sourceLists.map((l) => l.id)).not.toContain(listId);
  });
});