import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { trello } from "../shared/client.js";
import { customFieldSchema } from "../shared/schemas.js";

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-002] Verificar creación de un custom Field de tipo lista con opciones mediante POST y disponibilidad en el tablero @priority:high @type:acceptance", () => {
  let board;
  let customField;

  beforeAll(async () => {
    // 0.1 Precondición - Crear tablero
    const boardRes = await trello.post("boards", {
      name: `QA Board HLTC-002 - ${Date.now()}`,
      defaultLists: false,
    });
    board = await boardRes.json();
  });

  afterAll(async () => {
    // 9.1 Clean up - Eliminar el tablero al finalizar
    if (board?.id) {
      await trello.delete(`boards/${board.id}`);
    }
  });

  it("debería crear un custom field de tipo lista, validarlo mediante GET y eliminarlo exitosamente", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await trello.get(`boards/${board.id}`);
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST para crear un custom field de tipo lista
    const createRes = await trello.post("customFields", {
      name: "Task Priority List",
      idModel: board.id,
      modelType: "board",
      type: "list",
      pos: "top",
    });

    expect(createRes.status).toBe(200);
    customField = await createRes.json();

    // 3.1 Read-back - GET para verificar el custom field en el tablero
    const getRes = await trello.get(`customFields/${customField.id}`);
    expect(getRes.status).toBe(200);
    const getBody = await getRes.json();

    // 1. Status code, 2. Body y 3. Schema compartido con Zod
    expect(getBody).toHaveProperty("id", customField.id);
    expect(customFieldSchema.safeParse(getBody).success).toBe(true);

    // 4. Integridad de datos
    expect(getBody.name).toBe("Task Priority List");
    expect(getBody.type).toBe("list");

    // 4.1 Clean up - DELETE del custom field
    const deleteRes = await trello.delete(`customFields/${customField.id}`);
    expect(deleteRes.status).toBe(200);
  });
});