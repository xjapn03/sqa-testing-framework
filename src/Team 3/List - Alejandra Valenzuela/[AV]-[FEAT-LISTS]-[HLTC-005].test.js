import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { listSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[AV]-[FEAT-LISTS]-[HLTC-005] Verificar que una petición POST sin datos obligatorios sea rechazada con 400 @priority:high @type:negative", () => {
  let boardId;

  // Precondición: tablero aislado y vacío
  beforeAll(async () => {
    const board = await createBoard(`QA3-T3-Lists-HLTC-005-${Date.now()}`);
    expect(board.id).toBeTruthy();
    boardId = board.id;
  });

  // Limpieza
  afterAll(async () => {
    if (boardId) await deleteBoard(boardId);
  });

  const cases = [
    { title: "sin name", params: () => ({ idBoard: boardId }) },
    { title: "sin idBoard", params: () => ({ name: "Invalid List" }) },
    { title: "sin name ni idBoard", params: () => ({}) },
  ];

  it.each(cases)("rechaza crear una lista $title", async ({ params }) => {
    // Acción
    const res = await requestManager.post("lists", params());
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = text; }

    // Validación independiente: el tablero sigue sin listas
    const listsRes = await requestManager.get(`boards/${boardId}/lists`);
    const lists = await listsRes.json();

    // 1. Status code
    expect(res.status).toBe(400);

    // 2. Body: trae información del error
    expect(text.length).toBeGreaterThan(0);

    // 3. Schema: la respuesta NO es una lista válida
    expect(listSchema.safeParse(body).success).toBe(false);

    // 4. Integridad de datos
    expect(listsRes.status).toBe(200);
    expect(lists).toHaveLength(0);
  });
});