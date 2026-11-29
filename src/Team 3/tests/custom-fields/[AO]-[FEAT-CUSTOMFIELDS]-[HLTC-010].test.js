import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-010";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-010";
const CUSTOM_FIELD_NAME = "Invalid Type Field";
const INVALID_FIELD_TYPE = "unsupported_type";
const MODEL_TYPE_BOARD = "board";
const EXPECTED_ERROR_STATUSES = [400];

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-010] Verificar rechazo al crear un Custom Field con un type inválido @priority:medium @type:negative", { tags: ["negative", "regression"] }, () => {
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  it("debería retornar código de error 400 al enviar un tipo de dato no soportado por Trello", async () => {
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    const createRes = await requestManager.post(endpoints.customFields.root, {
      name: CUSTOM_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: INVALID_FIELD_TYPE,
      pos: "top",
    });

    expect(EXPECTED_ERROR_STATUSES).toContain(createRes.status);

    const errorText = await createRes.text();
    expect(errorText).toBeDefined();
    expect(errorText.length).toBeGreaterThan(0);
  });
});