import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, afterAll } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardSchema, boardStarSchema } from "../../shared/core/schemas.js";
import {
  createBoardStar,
  deleteBoardStar,
} from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-010]";
const BOARD_NAME_PREFIX = "QA3-T3-Members-HLTC-010";
const BOARD_FIELDS = "id,name,closed,url";
const STARRED_FILTER = "starred";
const OPEN_FILTER = "open";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar los tableros marcados como favoritos por el miembro @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza del tablero: hook común
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let starId;

  // Respaldo si el test falla antes de borrar el star
  afterAll(async () => {
    if (starId) await deleteBoardStar(starId);
  });

  it("incluye el tablero con star en filter=starred y lo excluye después de borrar el star", async () => {
    // Precondición/Acción: marcar el tablero como favorito
    const created = await createBoardStar(board.boardId);
    starId = created.id;
    expect(created.idBoard).toBe(board.boardId);
    expect(boardStarSchema.safeParse(created).success).toBe(true);
    logger.info("test:action", { test: TEST_ID, boardStarId: starId });

    // Acción: consultar los tableros favoritos y los abiertos
    const starredRes = await requestManager.get(
      endpoints.members.boards(config.idMember),
      { fields: BOARD_FIELDS, filter: STARRED_FILTER }
    );
    const starred = await starredRes.json();

    const openRes = await requestManager.get(
      endpoints.members.boards(config.idMember),
      { fields: BOARD_FIELDS, filter: OPEN_FILTER }
    );
    const open = await openRes.json();

    // 1. Status code
    expect(starredRes.status).toBe(HTTP_OK);
    expect(openRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(Array.isArray(starred)).toBe(true);
    expect(starred.length).toBeGreaterThan(0);
    expect(Array.isArray(open)).toBe(true);

    // 3. Schema
    expect(starred.every((item) => boardSchema.safeParse(item).success)).toBe(true);
    expect(open.every((item) => boardSchema.safeParse(item).success)).toBe(true);

    // 4. Integridad de datos: el tablero está starred y sigue abierto
    expect(starred.some((item) => item.id === board.boardId)).toBe(true);
    expect(open.some((item) => item.id === board.boardId)).toBe(true);

    // Limpieza del star y verificación de que sale del filtro starred
    const deleteRes = await deleteBoardStar(starId);
    expect(deleteRes.status).toBe(HTTP_OK);
    logger.info("test:cleanup", { test: TEST_ID, boardStarId: starId });
    starId = null;

    const afterRes = await requestManager.get(
      endpoints.members.boards(config.idMember),
      { fields: BOARD_FIELDS, filter: STARRED_FILTER }
    );
    const after = await afterRes.json();

    expect(afterRes.status).toBe(HTTP_OK);
    expect(after.some((item) => item.id === board.boardId)).toBe(false);
  });
});
