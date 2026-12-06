import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { cardChecklistsSchema } from "../../shared/core/schemas.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();
const TEST_ID = "[MC]-[FEAT-CHECKLISTS]-[HLTC-010]";
const BOARD_NAME_PREFIX = "QA3-T3-Checklists-HLTC-010";
const LIST_NAME = "QA Checklists List";
const CARD_NAME = "QA Checklists Card";
const CHECKLIST_NAME = "QA Invalid Checklist";

describe(`${TEST_ID} Verificar que una peticion POST sin idCard sea rechazada @priority:medium @type:negative`,{ tags: ["negative", "regression"] },() => {
  // Precondicion y limpieza: tablero aislado (hook comun)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;

  beforeAll(async () => {
    // Precondicion: lista y tarjeta asociadas al tablero temporal
    const list = await createList(board.boardId, LIST_NAME);
    expect(list.id).toBeTruthy();
    card = await createCardInList(list.id, CARD_NAME);
    expect(card.id).toBeTruthy();
    expect(card.idBoard).toBe(board.boardId);
    logger.info("test:precondition", { test: TEST_ID, boardId: board.boardId, cardId: card.id });
  });

  it("rechaza crear una checklist sin idCard", async () => {
    // estado inicial de la tarjeta
    const beforeRes = await requestManager.get(endpoints.cards.byId(card.id));
    expect(beforeRes.status).toBe(HTTP_STATUS.OK);
    const before = await beforeRes.json();
    assertSchema(cardChecklistsSchema, before);

    // Accion: omitir el parametro obligatorio idCard
    const res = await requestManager.post(endpoints.checklists.root, { name: CHECKLIST_NAME });
    logger.info("test:action", { test: TEST_ID, status: res.status });
    const errorBody = await res.text();

    // Validacion independiente
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));

    // 1. Status code
    expect(res.status).toBe(HTTP_STATUS.BAD_REQUEST);
    expect(getRes.status).toBe(HTTP_STATUS.OK);
    const fetched = await getRes.json();

    // 2. Body
    expect(errorBody.trim()).not.toBe("");
    expect(errorBody).toMatch(/idCard|card/i);

    // 3. Schema: la tarjeta sigue siendo valida; el error puede ser texto
    assertSchema(cardChecklistsSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.id).toBe(card.id);
    expect(fetched.idChecklists).toEqual(before.idChecklists);
  });
});