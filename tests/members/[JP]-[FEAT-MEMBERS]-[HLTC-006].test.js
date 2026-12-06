import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchemaArray } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-006]";
const BOARD_NAME_PREFIX = "QA3-T3-Members-HLTC-006";
const BOARD_FIELDS = "id,name,closed,url";
const CLOSED_FILTER = "closed";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar los tableros cerrados del miembro @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado con el hook común
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  it("devuelve solo tableros cerrados e incluye el tablero cerrado en la prueba", async () => {
    // Precondición/Acción: cerrar el tablero temporal
    const closeRes = await requestManager.put(endpoints.boards.byId(board.boardId), {
      closed: true,
    });
    const closedBoard = await closeRes.json();
    logger.info("test:action", { test: TEST_ID, boardId: board.boardId, closed: true });

    // Acción: consultar los tableros cerrados del miembro
    const res = await requestManager.get(endpoints.members.boards(config.idMember), {
      fields: BOARD_FIELDS,
      filter: CLOSED_FILTER,
    });
    const boards = await res.json();

    // 1. Status code
    expect(closeRes.status).toBe(HTTP_OK);
    expect(res.status).toBe(HTTP_OK);

    // 2. Body
    expect(closedBoard.closed).toBe(true);
    expect(Array.isArray(boards)).toBe(true);
    expect(boards.length).toBeGreaterThan(0);

    // 3. Schema
    assertSchemaArray(boardSchema, boards);

    // 4. Integridad de datos
    expect(boards.every((item) => item.closed === true)).toBe(true);
    expect(boards.some((item) => item.id === board.boardId)).toBe(true);
  });
});
