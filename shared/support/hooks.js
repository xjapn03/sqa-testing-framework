import { beforeAll, afterAll, expect } from "vitest";
import { createBoard, deleteBoard } from "./helpers.js";
import { logger } from "../core/logger.js";

// Registra un beforeAll que crea un tablero aislado y un afterAll que lo borra.
// Devuelve un objeto cuyo boardId se llena al correr el beforeAll.

export const useTempBoard = (testId, namePrefix) => {
  const ctx = { boardId: null };

  beforeAll(async () => {
    const board = await createBoard(`${namePrefix}-${Date.now()}`);
    expect(board.id).toBeTruthy();
    ctx.boardId = board.id;
    logger.info("test:precondition", { test: testId, boardId: ctx.boardId });
  });

  afterAll(async () => {
    if (ctx.boardId) await deleteBoard(ctx.boardId);
    logger.info("test:cleanup", { test: testId, boardId: ctx.boardId });
  });

  return ctx;
};