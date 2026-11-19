import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[AV]-[FEAT-LISTS]-[HLTC-001] Verificar que una petición POST cree una lista nueva en el tablero @priority:high @type:acceptance", () => {
  const listName = "QA List Alejandra";
  let boardId;

  // Precondición: tablero aislado
  beforeAll(async () => {
    const board = await createBoard(`QA3-T3-Lists-HLTC-001-${Date.now()}`);
    expect(board.id).toBeTruthy();
    boardId = board.id;
  });

  // Limpieza: borrar el tablero elimina también la lista
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
  });

  it("crea la lista y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post("lists", { name: listName, idBoard: boardId });
    const created = await createRes.json();

    // Validación independiente: GET de la lista creada
    const getRes = await requestManager.get(`lists/${created.id}`);
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(created.name).toBe(listName);
    expect(created.idBoard).toBe(boardId);
    expect(created.closed).toBe(false);

    // 3. Schema
    expect(listSchema.safeParse(created).success).toBe(true);
    expect(listSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(listName);
    expect(fetched.idBoard).toBe(boardId);
  });
});