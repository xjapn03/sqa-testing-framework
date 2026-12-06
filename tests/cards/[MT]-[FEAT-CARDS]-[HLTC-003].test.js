import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList, createLabel } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-003]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-003";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = "QA Card With Label";
const LABEL_NAME = `QA Label ${Date.now()}`;
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición PUT vincule una nueva label a una tarjeta previamente creada @priority:medium @type:acceptance,functional`, { tags: ["acceptance", "functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado 
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let label;

  // Precondición: tarjeta y label creadas en el mismo tablero
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME);
    label = await createLabel(board.boardId, LABEL_NAME);
  });

  it("vincula la label a la tarjeta y el vínculo persiste", async () => {
    // Acción
    const putRes = await requestManager.put(endpoints.cards.byId(card.id), { idLabels: label.id });
    const updated = await putRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id, labelId: label.id });

    // Validación: GET de la tarjeta
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const fetched = await getRes.json();

    // 1. Status code
    expect(putRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(updated.id).toBe(card.id);
    expect(updated.idLabels).toEqual([label.id]);
    expect(updated.labels).toHaveLength(1);
    expect(updated.labels[0].id).toBe(label.id);
    expect(updated.labels[0].name).toBe(LABEL_NAME);
    expect(updated.labels[0].color).toBe(label.color);

    // 3. Schema
    assertSchema(cardSchema, updated);
    assertSchema(cardSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.idLabels).toContain(label.id);
    expect(fetched.labels[0].idBoard).toBe(board.boardId);
    expect(fetched.name).toBe(card.name);
    expect(fetched.closed).toBe(false);
  });
});