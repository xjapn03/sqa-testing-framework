import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { config } from "../shared/config.js";
import { RequestManager } from "../shared/RequestManager.js";
import { boardSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";
import { membersTestData } from "../shared/test-data.js";

const requestManager = RequestManager.getInstance();

describe("[JP]-[FEAT-MEMBERS]-[HLTC-005] Verificar los tableros abiertos del miembro @priority:medium @type:functional", () => {
  let board;

  // Precondición: tablero aislado para garantizar al menos uno abierto
  beforeAll(async () => {
    board = await createBoard(membersTestData.name("HLTC-005"));
    expect(board.id).toBeTruthy();
  });

  // Limpieza
  afterAll(async () => {
    if (board?.id) await deleteBoard(board.id);
  });

  it("devuelve los tableros abiertos del miembro", async () => {
    // Acción
    const res = await requestManager.get(`members/${config.idMember}/boards`, {
      fields: "id,name,closed,url",
      filter: "open",
    });
    const boards = await res.json();

    // 1. Status code
    expect(res.status).toBe(200);

    // 2. Body
    expect(Array.isArray(boards)).toBe(true);
    expect(boards.length).toBeGreaterThan(0);

    // 3. Schema
    expect(boards.every((item) => boardSchema.safeParse(item).success)).toBe(true);

    // 4. Integridad de datos
    expect(boards.every((item) => item.closed === false)).toBe(true);
    expect(boards.some((item) => item.id === board.id)).toBe(true);
  });
});
