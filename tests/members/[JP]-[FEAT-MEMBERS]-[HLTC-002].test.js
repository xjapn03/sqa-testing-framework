import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, afterAll } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardStarSchema } from "../../shared/core/schemas.js";
import { deleteBoardStar } from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-002]";
const BOARD_NAME_PREFIX = "QA3-T3-Members-HLTC-002";
const BOARD_STAR_POS = "top";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar el ciclo de vida de un board star @priority:medium @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  // Precondición y limpieza del tablero: hook común
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let starId;

  // Respaldo si el test falla antes de borrar el star
  afterAll(async () => {
    if (starId) await deleteBoardStar(starId);
  });

  it("crea el star, lo consulta y lo elimina", async () => {
    // Precondición: el tablero no debe estar starred
    const starsRes = await requestManager.get(
      endpoints.members.boardStars(config.idMember)
    );
    const stars = await starsRes.json();
    expect(starsRes.status).toBe(HTTP_OK);
    expect(stars.some((star) => star.idBoard === board.boardId)).toBe(false);

    // Acción
    const createRes = await requestManager.post(
      endpoints.members.boardStars(config.idMember),
      { idBoard: board.boardId, pos: BOARD_STAR_POS }
    );
    const created = await createRes.json();
    starId = created.id;
    logger.info("test:action", { test: TEST_ID, boardStarId: starId });

    // Validación independiente: GET del star creado
    const getRes = await requestManager.get(
      endpoints.members.boardStar(config.idMember, starId)
    );
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(created.idBoard).toBe(board.boardId);

    // 3. Schema
    assertSchema(boardStarSchema, created);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.idBoard).toBe(board.boardId);

    // Limpieza del star dentro del test, antes de que el hook borre el tablero
    const deleteRes = await deleteBoardStar(starId);
    expect(deleteRes.status).toBe(HTTP_OK);
    logger.info("test:cleanup", { test: TEST_ID, boardStarId: starId });
    starId = null;
  });
});
