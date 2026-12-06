import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, afterAll } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardStarSchema } from "../../shared/core/schemas.js";
import {
  createBoardStar,
  deleteBoardStar,
} from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-008]";
const BOARD_NAME_PREFIX = "QA3-T3-Members-HLTC-008";
const MISSING_STAR_ID = "0".repeat(24);
const MALFORMED_STAR_ID = "not-a-valid-board-star";
const INVALID_ID_PATTERN = /invalid value for idBoardStar/i;
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;

describe(`${TEST_ID} Verificar el borrado de un board star inexistente y de un id malformado @priority:medium @type:negative`, { tags: ["negative", "regression"] }, () => {
  // Precondición y limpieza del tablero: hook común
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let starId;

  // Respaldo si el test falla antes de borrar el star
  afterAll(async () => {
    if (starId) await deleteBoardStar(starId);
  });

  it("borra de forma idempotente un star inexistente y rechaza un id malformado sin afectar el star real", async () => {
    // Precondición: crear un board star real
    const created = await createBoardStar(board.boardId);
    starId = created.id;
    expect(created.idBoard).toBe(board.boardId);
    assertSchema(boardStarSchema, created);
    logger.info("test:precondition", { test: TEST_ID, boardStarId: starId });

    // Acción 1: borrar un id con formato válido pero inexistente
    const deleteMissing = await requestManager.delete(
      endpoints.members.boardStar(config.idMember, MISSING_STAR_ID)
    );
    const missingBody = await deleteMissing.json();

    // Acción 2: borrar un id malformado
    const deleteMalformed = await requestManager.delete(
      endpoints.members.boardStar(config.idMember, MALFORMED_STAR_ID)
    );
    const malformedText = await deleteMalformed.text();

    // Validación independiente: el star real sigue existiendo
    const starsRes = await requestManager.get(
      endpoints.members.boardStars(config.idMember)
    );
    const stars = await starsRes.json();

    // 1. Status code
    expect(deleteMissing.status).toBe(HTTP_OK);
    expect(deleteMalformed.status).toBe(HTTP_BAD_REQUEST);
    expect(starsRes.status).toBe(HTTP_OK);

    // 2. Body: el borrado inexistente es idempotente y el malformado explica el error
    expect(missingBody).toHaveProperty("_value", null);
    expect(malformedText).toMatch(INVALID_ID_PATTERN);

    // 3. Schema
    expect(Array.isArray(stars)).toBe(true);

    // 4. Integridad de datos
    expect(stars.some((star) => star.id === starId)).toBe(true);
    expect(stars.some((star) => star.id === MISSING_STAR_ID)).toBe(false);

    // Limpieza del star dentro del test, antes de que el hook borre el tablero
    const deleteRes = await deleteBoardStar(starId);
    expect(deleteRes.status).toBe(HTTP_OK);
    logger.info("test:cleanup", { test: TEST_ID, boardStarId: starId });
    starId = null;
  });
});
