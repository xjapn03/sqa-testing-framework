import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema, checkItemSchema } from "../../shared/core/schemas.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-008]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-008";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";
const CHECK_ITEM_NAME = "QA Check Item";
const INCOMPLETE_STATE = "incomplete";
const COMPLETE_STATE = "complete";

describe(`${TEST_ID} Verificar que un elemento completado vuelva al estado incompleto @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondicion y limpieza: tablero aislado (hook comun)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let checklist;
  let item;

  beforeAll(async () => {
    // Precondicion: lista y tarjeta asociadas al tablero temporal
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.id).toBeTruthy();
    card = await createCardInList(list.id, CARD_NAME);
    expect(card.id).toBeTruthy();
    expect(card.idBoard).toBe(board.boardId);
    logger.info("test:precondition", { test: TEST_ID, boardId: board.boardId, cardId: card.id });

    // Precondicion: checklist existente
    const response = await requestManager.post(endpoints.checklists.root, {
      idCard: card.id, name: CHECKLIST_NAME,
    });
    expect(response.status).toBe(HTTP_STATUS.OK);
    checklist = await response.json();
    expect(checklistSchema.safeParse(checklist).success).toBe(true);
    expect(checklist.idCard).toBe(card.id);

    // Precondicion: check item existente
    const itemRes = await requestManager.post(endpoints.checklists.checkItems(checklist.id), {
      name: CHECK_ITEM_NAME,
    });
    expect(itemRes.status).toBe(HTTP_STATUS.OK);
    item = await itemRes.json();
    expect(checkItemSchema.safeParse(item).success).toBe(true);
    expect(item.idChecklist).toBe(checklist.id);
    expect(item.state).toBe(INCOMPLETE_STATE);

    const completeRes = await requestManager.put(endpoints.cards.checkItem(card.id, item.id), { state: COMPLETE_STATE });
    expect(completeRes.status).toBe(HTTP_STATUS.OK);
    const completed = await completeRes.json();
    expect(completed.state).toBe(COMPLETE_STATE);
  });

  it("marca un elemento completado como incompleto", async () => {
    // Accion
    const res = await requestManager.put(endpoints.cards.checkItem(card.id, item.id), { state: INCOMPLETE_STATE });
    expect(res.status).toBe(HTTP_STATUS.OK);
    const updated = await res.json();
    logger.info("test:action", { test: TEST_ID, checkItemId: item.id });

    // Validacion independiente
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));

    // 1. Status code
    expect(getRes.status).toBe(HTTP_STATUS.OK);
    const fetched = await getRes.json();

    // 2. Body
    expect(updated.state).toBe(INCOMPLETE_STATE);
    expect(updated.name).toBe(CHECK_ITEM_NAME);

    // 3. Schema
    expect(checkItemSchema.safeParse(updated).success).toBe(true);
    expect(checklistSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(updated.id).toBe(item.id);
    expect(updated.idChecklist).toBe(checklist.id);
    expect(fetched.checkItems).toContainEqual(expect.objectContaining({ id: item.id, state: INCOMPLETE_STATE, name: CHECK_ITEM_NAME }));
  });
});