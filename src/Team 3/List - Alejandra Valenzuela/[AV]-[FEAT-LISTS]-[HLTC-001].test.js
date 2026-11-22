import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-001]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-001";
const LIST_NAME = "QA List Alejandra";

describe(`${TEST_ID} Verificar que una petición POST cree una lista nueva en el tablero @priority:high @type:acceptance`, () => {
  let boardId;

  // Precondición: tablero aislado
  beforeAll(async () => {
    const board = await createBoard(`${BOARD_NAME_PREFIX}-${Date.now()}`);
    expect(board.id).toBeTruthy();
    boardId = board.id;
    logger.info("test:precondition", { test: TEST_ID, boardId });
  });

  // Limpieza: borrar el tablero elimina también la lista
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
    logger.info("test:cleanup", { test: TEST_ID, boardId });
  });

  it("crea la lista y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post("lists", { name: LIST_NAME, idBoard: boardId });
    const created = await createRes.json();
    logger.info("test:action", { test: TEST_ID, listId: created.id });

    // Validación independiente: GET de la lista creada
    const getRes = await requestManager.get(`lists/${created.id}`);
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(created.name).toBe(LIST_NAME);
    expect(created.idBoard).toBe(boardId);
    expect(created.closed).toBe(false);

    // 3. Schema
    expect(listSchema.safeParse(created).success).toBe(true);
    expect(listSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(LIST_NAME);
    expect(fetched.idBoard).toBe(boardId);
  });
});