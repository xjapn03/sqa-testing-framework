import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { customFieldSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-004";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-004";
const BOUNDARY_FIELD_NAME =
  "This is an exceptionally long custom field name, created for software quality assurance QA testing to verify server behavior and limits when exceeding the string lengths permitted by the Trello API, using extreme values and boundary testing within the environment";
const MODEL_TYPE_BOARD = "board";
const CUSTOM_FIELD_TYPE = "text";
const CUSTOM_FIELD_POS = "top";
const ALLOWED_BOUNDARY_STATUSES = [200, 400];
const MIN_PERSISTED_NAME_LENGTH = 10;

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-004] Verificar comportamiento del POST con valores limite en la longitud del nombre del Custom Field @priority:low @type:functional", { tags: ["functional", "regression"] }, () => {
  // 0.1 Precondición - Crear tablero
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customField;

  it("debería manejar valores límite en la longitud del nombre del custom field, validarlo en read-back y eliminarlo", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST creando custom field con longitud límite en el nombre
    const createRes = await requestManager.post(endpoints.customFields.root, {
      name: BOUNDARY_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: CUSTOM_FIELD_POS,
    });

    // Trello acepta la petición (200) truncando el exceso o rechaza si supera el límite duro (400)
    expect(ALLOWED_BOUNDARY_STATUSES).toContain(createRes.status);

    if (createRes.status === 200) {
      customField = await createRes.json();

      // 3.1 Read-back - GET para verificar el campo creado
      const getRes = await requestManager.get(endpoints.customFields.byId(customField.id));
      expect(getRes.status).toBe(200);
      const getBody = await getRes.json();

      // 1. Status code, 2. Body y 3. Schema con Zod
      expect(getBody).toHaveProperty("id", customField.id);
      assertSchema(customFieldSchema, getBody);

      // 4. Integridad de datos
      const persistedName = (getBody.display && getBody.display.name) || getBody.name;
      expect(typeof persistedName).toBe("string");
      expect(persistedName.length).toBeGreaterThanOrEqual(MIN_PERSISTED_NAME_LENGTH);
      expect(BOUNDARY_FIELD_NAME.startsWith(persistedName)).toBe(true);

      // 4.1 Clean up - DELETE del custom field
      const deleteRes = await requestManager.delete(endpoints.customFields.byId(customField.id));
      expect(deleteRes.status).toBe(200);
    } else {
      const errorText = await createRes.text();
      expect(errorText.length).toBeGreaterThan(0);
    }
  });
});