import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-007";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-007";
const CUSTOM_FIELD_NAME = "Environment List";
const CUSTOM_FIELD_TYPE = "list";
const CUSTOM_FIELD_POS = "top";
const MODEL_TYPE_BOARD = "board";
const OPTION_TEXT = "Production";
const OPTION_COLOR = "green";
const OPTION_POS = "top";
const JSON_HEADERS = { "Content-Type": "application/json" };

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-007] Verificar creación y consulta de opciones en un Custom Field de tipo list @priority:high @type:functional", { tags: ["functional", "regression"] }, () => {
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customField;

  it("debería agregar una opción a un custom field tipo lista y recuperarla con GET", async () => {
    const boardCheckRes = await requestManager.get(endpoints.boards.byId(board.boardId));
    expect(boardCheckRes.status).toBe(200);

    const createCfRes = await requestManager.post(endpoints.customFields.root, {
      name: CUSTOM_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: CUSTOM_FIELD_POS,
    });
    expect(createCfRes.status).toBe(200);
    customField = await createCfRes.json();

    const optionsUrl = `${endpoints.customFields.byId(customField.id)}/options`;

    const addOptionRes = await requestManager.post(
      optionsUrl,
      {},
      {
        formData: JSON.stringify({
          value: { text: OPTION_TEXT },
          color: OPTION_COLOR,
          pos: OPTION_POS,
        }),
        headers: JSON_HEADERS,
      }
    );
    expect(addOptionRes.status).toBe(200);
    const createdOption = await addOptionRes.json();
    expect(createdOption).toHaveProperty("id");

    const getOptionsRes = await requestManager.get(optionsUrl);
    expect(getOptionsRes.status).toBe(200);
    const optionsList = await getOptionsRes.json();

    expect(Array.isArray(optionsList)).toBe(true);
    const found = optionsList.find(
      (opt) => (opt.id ?? opt._id) === createdOption.id
    );
    expect(found).toBeDefined();
    expect(found.value.text).toBe(OPTION_TEXT);
    expect(found.color).toBe(OPTION_COLOR);

    const deleteCfRes = await requestManager.delete(endpoints.customFields.byId(customField.id));
    expect(deleteCfRes.status).toBe(200);
  });
});