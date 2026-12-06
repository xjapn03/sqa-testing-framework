import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { checklistSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-004]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-004";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";
const UPDATED_CHECKLIST_NAME = "Checklist QA Updated";

describe(`${TEST_ID} Verificar que se pueda renombrar una checklist @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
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

    // Precondicion: checklist con el nombre original
    const response = await requestManager.post(endpoints.checklists.root, { idCard: card.id, name: CHECKLIST_NAME });
    expect(response.status).toBe(200);
    checklist = await response.json();
    expect(checklist.name).toBe(CHECKLIST_NAME);
    logger.info("test:precondition", { test: TEST_ID, checklistId: checklist.id });
  });

  it("cambia el nombre de una checklist y verifica el valor guardado", async () => {
    // Accion
    const updateRes = await requestManager.put(endpoints.checklists.byId(checklist.id), { name: UPDATED_CHECKLIST_NAME });
    expect(updateRes.status).toBe(200);
    const updated = await updateRes.json();
    logger.info("test:action", { test: TEST_ID, action: "rename-checklist", checklistId: checklist.id });

    // Validacion independiente: consultar la checklist despues de la accion
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));
    expect(getRes.status).toBe(200);
    const fetched = await getRes.json();

    // 1. Status code
    expect(updateRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updated.name).toBe(UPDATED_CHECKLIST_NAME);
    expect(fetched.name).toBe(UPDATED_CHECKLIST_NAME);
    expect(updated.name).not.toBe(CHECKLIST_NAME);

    // 3. Schema
    assertSchema(checklistSchema, updated);
    assertSchema(checklistSchema, fetched);

    // 4. Integridad de datos
    expect(updated.id).toBe(checklist.id);
    expect(updated.idCard).toBe(card.id);
    expect(fetched.id).toBe(checklist.id);
    expect(fetched.idBoard).toBe(board.boardId);
  });
});