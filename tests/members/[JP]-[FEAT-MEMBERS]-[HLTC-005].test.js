import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchemaArray } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-005]";
const BOARD_NAME_PREFIX = "QA3-T3-Members-HLTC-005";
const BOARD_FIELDS = "id,name,closed,url";
const BOARD_FILTER = "open";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar los tableros abiertos del miembro @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado con el hook común
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  it("devuelve los tableros abiertos del miembro", async () => {
    // Acción
    const res = await requestManager.get(
      endpoints.members.boards(config.idMember),
      { fields: BOARD_FIELDS, filter: BOARD_FILTER }
    );
    const boards = await res.json();
    logger.info("test:action", { test: TEST_ID, boardCount: boards.length });

    // 1. Status code
    expect(res.status).toBe(HTTP_OK);

    // 2. Body
    expect(Array.isArray(boards)).toBe(true);
    expect(boards.length).toBeGreaterThan(0);

    // 3. Schema
    assertSchemaArray(boardSchema, boards);

    // 4. Integridad de datos
    expect(boards.every((item) => item.closed === false)).toBe(true);
    expect(boards.some((item) => item.id === board.boardId)).toBe(true);
  });
});
