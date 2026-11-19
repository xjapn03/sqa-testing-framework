import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, createList, deleteBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[AV]-[FEAT-LISTS]-[HLTC-003] Verificar que una petición PUT archive una lista (closed=true) @priority:medium @type:regression", () => {
  const listName = "ArchiveTestList";
  let boardId;
  let listId;

  // Precondición: tablero aislado + lista activa
  beforeAll(async () => {
    const board = await createBoard(`QA3-T3-Lists-HLTC-003-${Date.now()}`);
    boardId = board.id;
    const list = await createList(boardId, listName);
    expect(list.closed).toBe(false);
    listId = list.id;
  });

  // Limpieza
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
  });

  it("archiva la lista y deja de aparecer entre las listas activas", async () => {
    // Acción
    const putRes = await requestManager.put(`lists/${listId}`, { closed: true });
    const archived = await putRes.json();

    // Validación independiente: GET de la lista + listas activas del tablero
    const getRes = await requestManager.get(`lists/${listId}`);
    const fetched = await getRes.json();
    const activeLists = await (await requestManager.get(`boards/${boardId}/lists`)).json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(archived.closed).toBe(true);
    expect(archived.name).toBe(listName);

    // 3. Schema
    expect(listSchema.safeParse(archived).success).toBe(true);
    expect(listSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(listId);
    expect(fetched.idBoard).toBe(boardId);
    expect(fetched.closed).toBe(true);
    expect(activeLists.map((l) => l.id)).not.toContain(listId);
  });
});