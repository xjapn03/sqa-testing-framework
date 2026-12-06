import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { customFieldSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-006";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-006";
const FIRST_FIELD_NAME = "Department";
const SECOND_FIELD_NAME = "Story Points";
const MODEL_TYPE_BOARD = "board";
const TYPE_TEXT = "text";
const TYPE_NUMBER = "number";
const POS_TOP = "top";
const POS_BOTTOM = "bottom";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-006] Verificar consulta de todos los Custom Fields de un tablero mediante GET @priority:high @type:acceptance", { tags: ["acceptance", "smoke"] }, () => {
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let fieldOne;
  let fieldTwo;

  it("debería listar todos los custom fields creados en el tablero y validar cada esquema", async () => {
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    const resOne = await requestManager.post(endpoints.customFields.root, {
      name: FIRST_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: TYPE_TEXT,
      pos: POS_TOP,
    });
    expect(resOne.status).toBe(200);
    fieldOne = await resOne.json();

    const resTwo = await requestManager.post(endpoints.customFields.root, {
      name: SECOND_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: TYPE_NUMBER,
      pos: POS_BOTTOM,
    });
    expect(resTwo.status).toBe(200);
    fieldTwo = await resTwo.json();

    const listRes = await requestManager.get(`${endpoints.boards.byId(board.boardId)}/customFields`);
    expect(listRes.status).toBe(200);
    const fieldsList = await listRes.json();

    expect(Array.isArray(fieldsList)).toBe(true);
    expect(fieldsList.length).toBeGreaterThanOrEqual(2);

    for (const item of fieldsList) {
      assertSchema(customFieldSchema, item);
    }

    const ids = fieldsList.map((f) => f.id);
    expect(ids).toContain(fieldOne.id);
    expect(ids).toContain(fieldTwo.id);

    await requestManager.delete(endpoints.customFields.byId(fieldOne.id));
    await requestManager.delete(endpoints.customFields.byId(fieldTwo.id));
  });
});