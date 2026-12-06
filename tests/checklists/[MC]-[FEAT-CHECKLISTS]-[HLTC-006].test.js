import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema, cardChecklistsSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-006]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-006";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";
const SECOND_CHECKLIST_NAME = "Checklist QA Second";
const EXPECTED_COUNT = 2;

describe(`${TEST_ID} Verificar que una tarjeta pueda contener varias checklists @priority:medium @type:functional`,{ tags: ["functional", "regression"] },() => {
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
    logger.info("test:precondition", { test: TEST_ID, boardId: board.boardId, cardId: card.id });

    // Precondicion: checklist existente
    const response = await requestManager.post(endpoints.checklists.root, {
      idCard: card.id, name: CHECKLIST_NAME,
    });
    expect(response.status).toBe(HTTP_STATUS.OK);
    checklist = await response.json();
    assertSchema(checklistSchema, checklist);
    expect(checklist.idCard).toBe(card.id);
  });

  it("crea una segunda checklist sin perder la primera", async () => {
    // Accion: crear una segunda checklist
    const res = await requestManager.post(endpoints.checklists.root, {
      idCard: card.id, name: SECOND_CHECKLIST_NAME,
    });
    expect(res.status).toBe(HTTP_STATUS.OK);
    const created = await res.json();
    logger.info("test:action", { test: TEST_ID, checklistId: created.id });

    // consultar la tarjeta
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    // 1. Status code
    expect(getRes.status).toBe(HTTP_STATUS.OK);
    const fetched = await getRes.json();

    // 2. Body
    expect(created.name).toBe(SECOND_CHECKLIST_NAME);
    expect(fetched.idChecklists).toHaveLength(EXPECTED_COUNT);

    // 3. Schema
    assertSchema(checklistSchema, created);
    assertSchema(cardChecklistsSchema, fetched);

    // 4. Integridad de datos
    expect(created.id).not.toBe(checklist.id);
    expect(created.idCard).toBe(card.id);
    expect(fetched.id).toBe(card.id);
    expect(fetched.idChecklists).toEqual(expect.arrayContaining([checklist.id, created.id]));
  });
});