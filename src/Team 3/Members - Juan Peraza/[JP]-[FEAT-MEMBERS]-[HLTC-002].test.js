import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { config } from "../shared/config.js";
import { RequestManager } from "../shared/RequestManager.js";
import { boardStarSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard, deleteBoardStar } from "../shared/helpers.js";
import { membersTestData } from "../shared/test-data.js";

const requestManager = RequestManager.getInstance();

describe("[JP]-[FEAT-MEMBERS]-[HLTC-002] Verificar el ciclo de vida de un board star @priority:medium @type:acceptance", () => {
  let board;
  let starId;

  // Precondición: tablero aislado
  beforeAll(async () => {
    board = await createBoard(membersTestData.name("HLTC-002"));
    expect(board.id).toBeTruthy();
  });

  // Limpieza
  afterAll(async () => {
    if (starId) await deleteBoardStar(starId);
    if (board?.id) await deleteBoard(board.id);
  });

  it("crea el star y queda disponible al consultarlo", async () => {
    // Acción
    const createRes = await requestManager.post(
      `members/${config.idMember}/boardStars`,
      { idBoard: board.id, pos: "top" }
    );
    const created = await createRes.json();
    starId = created.id;

    // Validación independiente: GET del star creado
    const getRes = await requestManager.get(
      `members/${config.idMember}/boardStars/${starId}`
    );
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(created.idBoard).toBe(board.id);

    // 3. Schema
    expect(boardStarSchema.safeParse(created).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.idBoard).toBe(board.id);
  });
});
