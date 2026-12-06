import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema, checkItemSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-002]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-002";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";
const CHECK_ITEM_NAME = "QA Check Item";
const INITIAL_STATE = "incomplete";

describe(`${TEST_ID} Verificar que se agregue un elemento a una checklist @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  // Precondicion y limpieza: tablero aislado (hook comun)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let checklist;

  beforeAll(async () => {
    // Precondicion: lista y tarjeta asociadas al tablero temporal
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.id).toBeTruthy();
    card = await createCardInList(list.id, CARD_NAME);
    expect(card.id).toBeTruthy();
    expect(card.idBoard).toBe(board.boardId);
    logger.info("test:precondition", { test: TEST_ID, boardId: board.boardId, listId: list.id, cardId: card.id });

    // Precondicion: checklist existente
    const response = await requestManager.post(endpoints.checklists.root, { idCard: card.id, name: CHECKLIST_NAME });
    expect(response.status).toBe(200);
    checklist = await response.json();
    expect(checklist.id).toBeTruthy();
    logger.info("test:precondition", { test: TEST_ID, checklistId: checklist.id });
  });

  it("agrega un check item y verifica que aparece en la checklist", async () => {
    // Accion
    const addRes = await requestManager.post(endpoints.checklists.checkItems(checklist.id), { name: CHECK_ITEM_NAME });
    expect(addRes.status).toBe(200);
    const item = await addRes.json();
    logger.info("test:action", { test: TEST_ID, action: "add-check-item", checkItemId: item.id });

    // Validacion independiente: consultar la checklist despues de la accion
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();
    const savedItem = fetched.checkItems.find((value) => value.id === item.id);

    // 1. Status code
    expect(addRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(item.id).toBeTruthy();
    expect(item.name).toBe(CHECK_ITEM_NAME);
    expect(item.state).toBe(INITIAL_STATE);
    expect(savedItem).toBeDefined();
    expect(savedItem.state).toBe(INITIAL_STATE);

    // 3. Schema
    assertSchema(checkItemSchema, item);
    assertSchema(checklistSchema, fetched);

    // 4. Integridad de datos
    expect(item.idChecklist).toBe(checklist.id);
    expect(savedItem.id).toBe(item.id);
    expect(savedItem.name).toBe(CHECK_ITEM_NAME);
    expect(fetched.idCard).toBe(card.id);
  });
});