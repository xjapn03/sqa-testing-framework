import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-002]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-002";
const LIST_NAME = "QA List Maximo";
const CARD_NAME_ORIGINAL = "QA Original Card";
const CARD_DESC_ORIGINAL = "Original description";
const CARD_NAME_UPDATED = `QA Updated Card ${Date.now()}`;
const CARD_DESC_UPDATED = "Updated from Vitest";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición PUT actualice el nombre y la descripción de una tarjeta @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let list;
  let card;

  // Precondición: tarjeta existente
  beforeAll(async () => {
    list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME_ORIGINAL, CARD_DESC_ORIGINAL);
  });

  it("actualiza los datos y el cambio persiste", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.cards.byId(card.id), {
      name: CARD_NAME_UPDATED,
      desc: CARD_DESC_UPDATED,
    });
    const updated = await putRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id });

    // Validación: GET de la tarjeta actualizada
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const fetched = await getRes.json();

    // 1. Status code
    expect(putRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(updated.id).toBe(card.id);
    expect(updated.name).toBe(CARD_NAME_UPDATED);
    expect(updated.desc).toBe(CARD_DESC_UPDATED);
    expect(updated.closed).toBe(false);
    expect(updated.idList).toBe(list.id);

    // 3. Schema
    assertSchema(cardSchema, updated);
    assertSchema(cardSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.name).toBe(CARD_NAME_UPDATED);
    expect(fetched.desc).toBe(CARD_DESC_UPDATED);
    expect(fetched.name).not.toBe(card.name);
    expect(fetched.idBoard).toBe(board.boardId);
  });
});