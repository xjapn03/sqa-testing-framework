import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-001]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-001";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";

describe(`${TEST_ID} Verificar la creacion de una checklist dentro de una tarjeta @priority:high @type:acceptance`, { tags: ["acceptance", "smoke"] }, () => {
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
  });

  it("crea una checklist y confirma que pertenece a la tarjeta", async () => {
    // Accion: crear una checklist
    const createRes = await requestManager.post(endpoints.checklists.root, { idCard: card.id, name: CHECKLIST_NAME });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();
    logger.info("test:action", { test: TEST_ID, action: "create-checklist", checklistId: checklist.id });

    // Validacion independiente: GET de la checklist creada
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(checklist.id).toBeTruthy();
    expect(checklist.name).toBe(CHECKLIST_NAME);
    expect(checklist.idCard).toBe(card.id);
    expect(checklist.idBoard).toBe(board.boardId);
    expect(checklist.checkItems).toEqual([]);

    // 3. Schema
    assertSchema(checklistSchema, checklist);
    assertSchema(checklistSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.id).toBe(checklist.id);
    expect(fetched.name).toBe(CHECKLIST_NAME);
    expect(fetched.idCard).toBe(card.id);
    expect(fetched.idBoard).toBe(board.boardId);
  });
});