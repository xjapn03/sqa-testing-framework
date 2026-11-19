import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { customFieldSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-005] Verificar la eliminación de un custom Field mediante DELETE sin afectar a los demás campos del tablero @priority:medium @type:functional", () => {
  let board;
  let customFieldToDelete;
  let customFieldToPersist;

  beforeAll(async () => {
    // 0.1 Precondición - Crear tablero
    const boardRes = await requestManager.post("boards", {
      name: `QA Board HLTC-005 - ${Date.now()}`,
      defaultLists: false,
    });
    board = await boardRes.json();

    // 1.1 Precondición - Crear el primer custom field (el que será eliminado)
    const cf1Res = await requestManager.post("customFields", {
      name: "Field To Delete",
      idModel: board.id,
      modelType: "board",
      type: "text",
      pos: "top",
    });
    customFieldToDelete = await cf1Res.json();

    // 1.1 Precondición - Crear un segundo custom field
    const cf2Res = await requestManager.post("customFields", {
      name: "Field To Keep",
      idModel: board.id,
      modelType: "board",
      type: "text",
      pos: "bottom",
    });
    customFieldToPersist = await cf2Res.json();
  });

  afterAll(async () => {
    // 9.1 Clean up - Eliminar el tablero al finalizar
    if (board?.id) {
      await requestManager.delete(`boards/${board.id}`);
    }
  });

  it("debería eliminar un custom field mediante DELETE sin afectar al resto de campos del tablero", async () => {
    // 0.2 Precondición - Verificar disponibilidad del tablero
    const boardCheckRes = await requestManager.get(`boards/${board.id}`);
    expect(boardCheckRes.status).toBe(200);

    // 3.1 Read-back - Validar el campo antes de borrarlo
    const getBeforeRes = await requestManager.get(`customFields/${customFieldToDelete.id}`);
    expect(getBeforeRes.status).toBe(200);
    const getBeforeBody = await getBeforeRes.json();
    expect(customFieldSchema.safeParse(getBeforeBody).success).toBe(true);

    // 4.1 Acción - DELETE del primer custom field
    const deleteRes = await requestManager.delete(`customFields/${customFieldToDelete.id}`);
    expect(deleteRes.status).toBe(200);

    // Verificación de integridad: El campo eliminado ya no debe existir (404)
    const getDeletedRes = await requestManager.get(`customFields/${customFieldToDelete.id}`);
    expect(getDeletedRes.status).toBe(404);

    // Verificación de que el segundo campo sigue intacto y disponible en el tablero
    const getPersistedRes = await requestManager.get(`customFields/${customFieldToPersist.id}`);
    expect(getPersistedRes.status).toBe(200);
    const persistedBody = await getPersistedRes.json();
    
    // 1. Status, 2. Body, 3. Schema y 4. Integridad de datos del campo persistente
    expect(customFieldSchema.safeParse(persistedBody).success).toBe(true);
    expect(persistedBody.id).toBe(customFieldToPersist.id);
    expect(persistedBody.name).toBe("Field To Keep");

    // Limpieza final del campo persistente sobrante
    await requestManager.delete(`customFields/${customFieldToPersist.id}`);
  });
});