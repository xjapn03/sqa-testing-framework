import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";

const TEST_ID = "AO-FEAT-CUSTOMFIELDS-HLTC-009";
const BOARD_NAME_PREFIX = "QA-Board-HLTC-009";
const LIST_NAME = "QA List";
const CARD_NAME = "QA Card Custom Field";
const CUSTOM_FIELD_NAME = "Ticket Code";
const CUSTOM_FIELD_VALUE = "QA-2026-09";
const MODEL_TYPE_BOARD = "board";
const JSON_HEADERS = { "Content-Type": "application/json" };

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-009] Verificar asignación y lectura de valor de Custom Field en una Card @priority:high @type:acceptance", { tags: ["acceptance", "smoke"] }, () => {
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let customField;

  it("debería asignar un valor a un custom field en una card y verificarlo en customFieldItems", async () => {
    const listRes = await requestManager.post(endpoints.lists.root, {
      name: LIST_NAME,
      idBoard: board.boardId,
    });
    expect(listRes.status).toBe(200);
    const list = await listRes.json();

    const cardRes = await requestManager.post(endpoints.cards.root, {
      name: CARD_NAME,
      idList: list.id,
    });
    expect(cardRes.status).toBe(200);
    const card = await cardRes.json();

    const cfRes = await requestManager.post(endpoints.customFields.root, {
      name: CUSTOM_FIELD_NAME,
      idModel: board.boardId,
      modelType: MODEL_TYPE_BOARD,
      type: "text",
      pos: "top",
    });
    expect(cfRes.status).toBe(200);
    customField = await cfRes.json();

    const cardBase = endpoints.cards.byId(card.id);

    const putItemRes = await requestManager.put(
      `${cardBase}/customField/${encodeURIComponent(customField.id)}/item`,
      {},
      {
        formData: JSON.stringify({
          value: { text: CUSTOM_FIELD_VALUE },
        }),
        headers: JSON_HEADERS,
      }
    );
    expect(putItemRes.status).toBe(200);
    const updatedItem = await putItemRes.json();
    expect(updatedItem.value.text).toBe(CUSTOM_FIELD_VALUE);

    const getItemsRes = await requestManager.get(`${cardBase}/customFieldItems`);
    expect(getItemsRes.status).toBe(200);
    const items = await getItemsRes.json();

    const assignedItem = items.find((i) => i.idCustomField === customField.id);
    expect(assignedItem).toBeDefined();
    expect(assignedItem.value.text).toBe(CUSTOM_FIELD_VALUE);

    await requestManager.delete(endpoints.customFields.byId(customField.id));
  });
});