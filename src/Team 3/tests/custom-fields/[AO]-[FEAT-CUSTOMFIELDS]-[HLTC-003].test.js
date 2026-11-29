import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-003";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-003";
const MODEL_TYPE_BOARD = "board";
const EXPECTED_ERROR_STATUSES = [400];

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-003] Verificar respuesta de error al enviar un POST con parámetros obligatorios faltantes @priority:medium @type:functional", { tags: ["functional", "regression"] }, () => {
  // 0.1 Precondición - Crear tablero
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  it("debería retornar un código de error (400 o 422) al omitir parámetros obligatorios en el POST", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST omitiendo parámetros obligatorios
    const createRes = await requestManager.post(endpoints.customFields.root, {
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
    });

    // 1. Status code de error esperado
    expect(EXPECTED_ERROR_STATUSES).toContain(createRes.status);

    // 2. Body / Respuesta en texto plano que envía Trello ante el error
    const errorText = await createRes.text();
    expect(errorText).toBeDefined();
    expect(errorText.length).toBeGreaterThan(0);
  });
});