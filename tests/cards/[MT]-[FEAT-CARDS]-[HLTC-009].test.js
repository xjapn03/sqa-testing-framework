import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-009]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-009";
const SOURCE_LIST_NAME = "QA Source List Maximo";
const TARGET_LIST_NAME = "QA Target List Maximo";
const CARD_NAME = "QA Card To Move";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición PUT con idList mueva la tarjeta a otra lista del mismo tablero @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let sourceList;
  let targetList;
  let card;

  // Precondición: dos listas y una tarjeta en la lista origen
  beforeAll(async () => {
    sourceList = await createList(board.boardId, SOURCE_LIST_NAME);
    targetList = await createList(board.boardId, TARGET_LIST_NAME);
    card = await createCardInList(sourceList.id, CARD_NAME);
  });

  it("mueve la tarjeta a la lista destino y sale de la lista origen", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.cards.byId(card.id), { idList: targetList.id });
    const updated = await putRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id, targetListId: targetList.id, status: putRes.status });

    // Validación: GET de la tarjeta y de ambas listas
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const fetched = await getRes.json();
    const sourceAfter = await (
      await requestManager.get(endpoints.lists.cards(sourceList.id))
    ).json();
    const targetAfter = await (
      await requestManager.get(endpoints.lists.cards(targetList.id))
    ).json();

    // 1. Status code
    expect(putRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(updated.id).toBe(card.id);
    expect(updated.idList).toBe(targetList.id);
    expect(updated.idList).not.toBe(sourceList.id);

    // 3. Schema
    assertSchema(cardSchema, updated);
    assertSchema(cardSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.idList).toBe(targetList.id);
    expect(fetched.name).toBe(CARD_NAME);
    expect(targetAfter.map((c) => c.id)).toContain(card.id);
    expect(sourceAfter.map((c) => c.id)).not.toContain(card.id);
  });
});