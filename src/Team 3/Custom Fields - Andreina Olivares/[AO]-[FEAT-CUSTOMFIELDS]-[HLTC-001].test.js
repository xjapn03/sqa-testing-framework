import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { customFieldSchema } from "../shared/schemas.js";
import { createBoard, deleteBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-001] Verificar la creación exitosa de un custom Field de tipo texto mediante POST en un tablero valido @priority:high @type:smoke", () => {
  let board;
  let customField;

  beforeAll(async () => {
    // 0.1 Precondición - Crear tablero
    board = await createBoard(`QA Board HLTC-001 - ${Date.now()}`);
  });

  afterAll(async () => {
    // 9.1 Clean up - Eliminar el tablero al finalizar
    if (board?.id) {
      await deleteBoard(board.id);
    }
  });

  it("debería ejecutar el flujo completo de creación, lectura, actualización y eliminación del Custom Field", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(`boards/${board.id}`);
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST crear custom field
    const createRes = await requestManager.post("customFields", {
      name: "Urgency Level",
      idModel: board.id,
      modelType: "board",
      type: "text",
      pos: "top",
    });

    expect(createRes.status).toBe(200);
    customField = await createRes.json();

    // 3.1 Read-back - GET para verificar el campo creado
    const getRes = await requestManager.get(`customFields/${customField.id}`);
    expect(getRes.status).toBe(200);
    const getBody = await getRes.json();

    // 1. Status code, 2. Body y 3. Schema con Zod
    expect(customFieldSchema.safeParse(getBody).success).toBe(true);

    // 4. Integridad de datos
    expect(getBody.id).toBe(customField.id);
    expect(getBody.name).toBe("Urgency Level");
    expect(getBody.type).toBe("text");

    // 3.2 Acción - PUT actualizar nombre
    const updateRes = await requestManager.put(`customFields/${customField.id}`, {
      name: "Priority Updated",
    });
    expect(updateRes.status).toBe(200);
    const updateBody = await updateRes.json();
    expect(updateBody.name).toBe("Priority Updated");

    // 4.1 Clean up - DELETE del custom field
    const deleteRes = await requestManager.delete(`customFields/${customField.id}`);
    expect(deleteRes.status).toBe(200);
  });
});