import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema, checkItemSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-003]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-003";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";
const CHECK_ITEM_NAME = "QA Check Item";
const COMPLETED_STATE = "complete";
const INITIAL_STATE = "incomplete";

describe(`${TEST_ID} Verificar que un elemento quede marcado como completado @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  // Precondicion y limpieza: tablero aislado (hook comun)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let checklist;
  let createdItem;

  beforeAll(async () => {
    // Precondicion: lista y tarjeta asociadas al tablero temporal
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.id).toBeTruthy();
    card = await createCardInList(list.id, CARD_NAME);
    expect(card.id).toBeTruthy();
    expect(card.idBoard).toBe(board.boardId);
    logger.info("test:precondition", { test: TEST_ID, boardId: board.boardId, listId: list.id, cardId: card.id });

    // Precondicion: checklist y check item existentes
    const checklistRes = await requestManager.post(endpoints.checklists.root, { idCard: card.id, name: CHECKLIST_NAME });
    expect(checklistRes.status).toBe(200);
    checklist = await checklistRes.json();
    const itemRes = await requestManager.post(endpoints.checklists.checkItems(checklist.id), { name: CHECK_ITEM_NAME });
    expect(itemRes.status).toBe(200);
    createdItem = await itemRes.json();
    expect(createdItem.state).toBe(INITIAL_STATE);
    logger.info("test:precondition", { test: TEST_ID, checklistId: checklist.id, checkItemId: createdItem.id });
  });

  it("marca un check item como completado y comprueba el cambio", async () => {
    // Accion
    const updateRes = await requestManager.put(endpoints.cards.checkItem(card.id, createdItem.id), { state: COMPLETED_STATE });
    expect(updateRes.status).toBe(200);
    const updated = await updateRes.json();
    logger.info("test:action", { test: TEST_ID, action: "complete-check-item", checkItemId: createdItem.id });

    // Validacion independiente: consultar la checklist despues de la accion
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();
    const savedItem = fetched.checkItems.find((value) => value.id === createdItem.id);

    // 1. Status code
    expect(updateRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updated.state).toBe(COMPLETED_STATE);
    expect(updated.name).toBe(CHECK_ITEM_NAME);
    expect(savedItem).toBeDefined();
    expect(savedItem.state).toBe(COMPLETED_STATE);

    // 3. Schema
    assertSchema(checkItemSchema, updated);
    assertSchema(checklistSchema, fetched);

    // 4. Integridad de datos
    expect(updated.id).toBe(createdItem.id);
    expect(updated.idChecklist).toBe(checklist.id);
    expect(savedItem.id).toBe(createdItem.id);
    expect(savedItem.name).toBe(CHECK_ITEM_NAME);
  });
});