import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, createList, deleteBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[AV]-[FEAT-LISTS]-[HLTC-004] Verificar que una petición PUT mueva una lista a otro tablero @priority:medium @type:regression", () => {
  const listName = "ListsTest";
  let sourceId;
  let destId;
  let listId;

  // Precondición: tablero origen, tablero destino y lista en el origen
  beforeAll(async () => {
    sourceId = (await createBoard(`QA3-T3-Lists-HLTC-004-src-${Date.now()}`)).id;
    destId = (await createBoard(`QA3-T3-Lists-HLTC-004-dest-${Date.now()}`)).id;
    const list = await createList(sourceId, listName);
    expect(list.idBoard).toBe(sourceId);
    listId = list.id;
  });

  // Limpieza
  afterAll(async () => {
    if (sourceId) await deleteBoard(sourceId);
    if (destId) await deleteBoard(destId);
  });

  it("mueve la lista al tablero destino y ya no está en el origen", async () => {
    // Acción
    const putRes = await requestManager.put(`lists/${listId}`, { idBoard: destId });
    const moved = await putRes.json();

    // Validación independiente: listas de ambos tableros
    const destRes = await requestManager.get(`boards/${destId}/lists`);
    const sourceRes = await requestManager.get(`boards/${sourceId}/lists`);
    const destLists = await destRes.json();
    const sourceLists = await sourceRes.json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(destRes.status).toBe(200);
    expect(sourceRes.status).toBe(200);

    // 2. Body
    expect(moved.idBoard).toBe(destId);
    expect(moved.name).toBe(listName);
    expect(moved.closed).toBe(false);

    // 3. Schema
    expect(listSchema.safeParse(moved).success).toBe(true);

    // 4. Integridad de datos
    expect(moved.id).toBe(listId);
    expect(destLists.find((l) => l.id === listId)?.name).toBe(listName);
    expect(sourceLists.map((l) => l.id)).not.toContain(listId);
  });
});