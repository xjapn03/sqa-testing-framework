import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-005]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-005";
const INVALID_LIST_NAME = "Invalid List";

describe(`${TEST_ID} Verificar que una petición POST sin datos obligatorios sea rechazada con 400 @priority:high @type:negative`, () => {
  let boardId;

  // Precondición: tablero aislado y vacío
  beforeAll(async () => {
    const board = await createBoard(`${BOARD_NAME_PREFIX}-${Date.now()}`);
    expect(board.id).toBeTruthy();
    boardId = board.id;
    logger.info("test:precondition", { test: TEST_ID, boardId });
  });

  // Limpieza
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
    logger.info("test:cleanup", { test: TEST_ID, boardId });
  });

  const cases = [
    { title: "sin name", params: () => ({ idBoard: boardId }) },
    { title: "sin idBoard", params: () => ({ name: INVALID_LIST_NAME }) },
    { title: "sin name ni idBoard", params: () => ({}) },
  ];

  it.each(cases)("rechaza crear una lista $title", async ({ title, params }) => {
    // Acción
    const res = await requestManager.post("lists", params());
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = text; }
    logger.info("test:action", { test: TEST_ID, case: title, status: res.status });

    // Validación independiente: el tablero sigue sin listas
    const listsRes = await requestManager.get(`boards/${boardId}/lists`);
    const lists = await listsRes.json();

    // 1. Status code
    expect(res.status).toBe(400);

    // 2. Body: trae información del error
    expect(text.length).toBeGreaterThan(0);

    // 3. Schema: la respuesta NO es una lista válida
    expect(listSchema.safeParse(body).success).toBe(false);

    // 4. Integridad de datos
    expect(listsRes.status).toBe(200);
    expect(lists).toHaveLength(0);
  });
});