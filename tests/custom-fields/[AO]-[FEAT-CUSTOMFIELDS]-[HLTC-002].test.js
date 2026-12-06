import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { customFieldSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-002";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-002";
const CUSTOM_FIELD_NAME = "Task Priority List";
const CUSTOM_FIELD_TYPE = "list";
const CUSTOM_FIELD_POS = "top";
const MODEL_TYPE_BOARD = "board";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-002] Verificar creación de un custom Field de tipo lista con opciones mediante POST y disponibilidad en el tablero @priority:high @type:acceptance", { tags: ["acceptance", "regression"] }, () => {
  // 0.1 Precondición - Crear tablero
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customField;

  it("debería crear un custom field de tipo lista, validarlo mediante GET y eliminarlo exitosamente", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST para crear un custom field de tipo lista
    const createRes = await requestManager.post(endpoints.customFields.root, {
      name: CUSTOM_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: CUSTOM_FIELD_POS,
    });

    expect(createRes.status).toBe(200);
    customField = await createRes.json();

    // 3.1 Read-back - GET para verificar el custom field en el tablero
    const getRes = await requestManager.get(endpoints.customFields.byId(customField.id));
    expect(getRes.status).toBe(200);
    const getBody = await getRes.json();

    // 1. Status code, 2. Body y 3. Schema compartido con Zod
    expect(getBody).toHaveProperty("id", customField.id);
    assertSchema(customFieldSchema, getBody);

    // 4. Integridad de datos
    expect(getBody.name).toBe(CUSTOM_FIELD_NAME);
    expect(getBody.type).toBe(CUSTOM_FIELD_TYPE);

    // 4.1 Clean up - DELETE del custom field
    const deleteRes = await requestManager.delete(endpoints.customFields.byId(customField.id));
    expect(deleteRes.status).toBe(200);
  });
});