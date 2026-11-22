import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, createList, deleteBoard } from "../shared/helpers.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-004]";
const SOURCE_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-src";
const DEST_BOARD_PREFIX = "QA3-T3-Lists-HLTC-004-dest";
const LIST_NAME = "ListsTest";

describe(`${TEST_ID} Verificar que una petición PUT mueva una lista a otro tablero @priority:medium @type:regression`, () => {
  let sourceId;
  let destId;
  let listId;

  // Precondición: tablero origen, tablero destino y lista en el origen
  beforeAll(async () => {
    sourceId = (await createBoard(`${SOURCE_BOARD_PREFIX}-${Date.now()}`)).id;
    destId = (await createBoard(`${DEST_BOARD_PREFIX}-${Date.now()}`)).id;
    const list = await createList(sourceId, LIST_NAME);
    expect(list.idBoard).toBe(sourceId);
    listId = list.id;
    logger.info("test:precondition", { test: TEST_ID, sourceId, destId, listId });
  });

  // Limpieza
  afterAll(async () => {
    if (sourceId) await deleteBoard(sourceId);
    if (destId) await deleteBoard(destId);
    logger.info("test:cleanup", { test: TEST_ID, sourceId, destId });
  });

  it("mueve la lista al tablero destino y ya no está en el origen", async () => {
    // Acción
    const putRes = await requestManager.put(`lists/${listId}`, { idBoard: destId });
    const moved = await putRes.json();
    logger.info("test:action", { test: TEST_ID, listId, movedTo: destId });

    // Validación independiente: listas de ambos tableros
    const destRes = await requestManager.get(`boards/${destId}/lists`);
    const sourceRes = await requestManager.get(`boards/${sourceId}/lists`);
    const destLists = await destRes.json();
    const sourceLists = await sourceRes.json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(destRes.status).toBe(200);
    expect(sourceRes.status).toBe(200);

    // 2. Body
    expect(moved.idBoard).toBe(destId);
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