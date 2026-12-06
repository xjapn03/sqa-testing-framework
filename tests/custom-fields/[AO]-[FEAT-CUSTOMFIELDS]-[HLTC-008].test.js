import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-008";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-008";
const CUSTOM_FIELD_NAME = "Release Stage";
const CUSTOM_FIELD_TYPE = "list";
const MODEL_TYPE_BOARD = "board";
const OPTION_TEXT = "Deprecated Stage";
const OPTION_COLOR = "red";
const JSON_HEADERS = { "Content-Type": "application/json" };

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-008] Verificar eliminación de una opción de un Custom Field tipo list mediante DELETE @priority:medium @type:functional", { tags: ["functional", "regression"] }, () => {
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customField;

  it("debería eliminar una opción específica de un custom field tipo lista sin eliminar el campo padre", async () => {
    const createCfRes = await requestManager.post(endpoints.customFields.root, {
      name: CUSTOM_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: CUSTOM_FIELD_TYPE,
      pos: "top",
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
          pos: "top",
        }),
        headers: JSON_HEADERS,
      }
    );
    expect(addOptionRes.status).toBe(200);
    const createdOption = await addOptionRes.json();

    const deleteOptionRes = await requestManager.delete(
      `${optionsUrl}/${encodeURIComponent(createdOption.id)}`
    );
    expect(deleteOptionRes.status).toBe(200);

    const getOptionsRes = await requestManager.get(optionsUrl);
    expect(getOptionsRes.status).toBe(200);
    const remainingOptions = await getOptionsRes.json();
    expect(remainingOptions.some((opt) => opt.id === createdOption.id)).toBe(false);

    const deleteCfRes = await requestManager.delete(endpoints.customFields.byId(customField.id));
    expect(deleteCfRes.status).toBe(200);
  });
});