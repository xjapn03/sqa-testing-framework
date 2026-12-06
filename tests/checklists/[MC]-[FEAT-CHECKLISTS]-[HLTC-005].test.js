import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { cardChecklistsSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-005]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-005";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "Checklist QA";

describe(`${TEST_ID} Verificar que se elimine una checklist @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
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

  it("elimina la checklist y verifica que ya no se puede consultar", async () => {
    // Accion: eliminar la checklist
    const deleteRes = await requestManager.delete(endpoints.checklists.byId(checklist.id));
    const deleteBody = await deleteRes.text();
    logger.info("test:action", { test: TEST_ID, action: "delete-checklist", checklistId: checklist.id, status: deleteRes.status });

    // Validacion independiente: comprobar que la checklist ya no existe
    const getRes = await requestManager.get(endpoints.checklists.byId(checklist.id));
    const cardRes = await requestManager.get(endpoints.cards.byId(card.id));
    expect(cardRes.status).toBe(200);
    const fetchedCard = await cardRes.json();

    // 1. Status code
    expect(deleteRes.status).toBe(200);
    expect(getRes.status).toBe(404);
    expect(cardRes.status).toBe(200);

    // 2. Body
    expect(typeof deleteBody).toBe("string");
    expect(fetchedCard.idChecklists).toBeInstanceOf(Array);
    expect(fetchedCard.idChecklists).not.toContain(checklist.id);

    // 3. Schema
    assertSchema(cardChecklistsSchema, fetchedCard);

    // 4. Integridad de datos
    expect(fetchedCard.id).toBe(card.id);
    expect(fetchedCard.idChecklists).not.toContain(checklist.id);
  });
});