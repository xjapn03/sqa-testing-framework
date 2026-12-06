import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { z } from "zod";
import { RequestManager } from "../../shared/api/request-manager.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-005]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-005";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = "QA Card To Delete";
const NOT_FOUND_TEXT = "The requested resource was not found.";
const CONTENT_TYPE_JSON = "application/json";
const CONTENT_TYPE_TEXT = "text/plain";
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;

// Respuesta de Trello al borrar una tarjeta: {"limits":{}}
const deleteResponseSchema = z.object({ limits: z.object({}) }).strict();

describe(`${TEST_ID} Verificar que una petición DELETE elimine permanentemente la tarjeta del tablero @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado (hook común).
  // Al borrar el tablero también se limpia la tarjeta si el test falla antes del DELETE.
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let list;
  let card;

  // Precondición: tarjeta existente
  beforeAll(async () => {
    list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME);
  });

  it("elimina la tarjeta y ya no se puede recuperar", async () => {
    // Acción
    const delRes = await requestManager.delete(endpoints.cards.byId(card.id));
    const delBody = await delRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id });

    // Validación: GET de la tarjeta borrada y estado de la lista
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const getText = await getRes.text();
    const listAfter = await (await requestManager.get(endpoints.lists.cards(list.id))).json();

    // 1. Status code
    expect(delRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_NOT_FOUND);

    // 2. Body
    expect(delBody).toHaveProperty("limits");
    expect(delBody).not.toHaveProperty("id");
    expect(getText).toBe(NOT_FOUND_TEXT);
    expect(getText).not.toContain(card.name);

    // 3. Schema
    expect(delRes.headers.get("content-type")).toContain(CONTENT_TYPE_JSON);
    assertSchema(deleteResponseSchema, delBody);
    expect(getRes.headers.get("content-type")).toContain(CONTENT_TYPE_TEXT);

    // 4. Integridad de datos: la tarjeta desapareció de la lista
    expect(listAfter.map((c) => c.id)).not.toContain(card.id);
  });
});