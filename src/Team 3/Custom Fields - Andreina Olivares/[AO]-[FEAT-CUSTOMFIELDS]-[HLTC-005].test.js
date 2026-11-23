import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { customFieldSchema } from "../shared/schemas.js";
import { useTempBoard } from "../shared/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-005";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-005";
const FIELD_TO_DELETE_NAME = "Field To Delete";
const FIELD_TO_KEEP_NAME = "Field To Keep";
const MODEL_TYPE_BOARD = "board";
const CUSTOM_FIELD_TYPE = "text";
const TOP_POS = "top";
const BOTTOM_POS = "bottom";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-005] Verificar la eliminación de un custom Field mediante DELETE sin afectar a los demás campos del tablero @priority:medium @type:functional", () => {
  // 0.1 Precondición - Crear tablero
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customFieldToDelete;
  let customFieldToPersist;

  beforeAll(async () => {
    // 1.1 Precondición - Crear el primer custom field (el que será eliminado)
    const cf1Res = await requestManager.post("customFields", {
      name: FIELD_TO_DELETE_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: TOP_POS,
    });
    customFieldToDelete = await cf1Res.json();

    // 1.1 Precondición - Crear un segundo custom field
    const cf2Res = await requestManager.post("customFields", {
      name: FIELD_TO_KEEP_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: BOTTOM_POS,
    });
    customFieldToPersist = await cf2Res.json();
  });

  it("debería eliminar un custom field mediante DELETE sin afectar al resto de campos del tablero", async () => {
    // 0.2 Precondición - Verificar disponibilidad del tablero
    const boardCheckRes = await requestManager.get(`boards/${board.boardId}`);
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
    expect(persistedBody.name).toBe(FIELD_TO_KEEP_NAME);

    // Limpieza final del campo persistente sobrante
    await requestManager.delete(`customFields/${customFieldToPersist.id}`);
  });
});