import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList, createLabel } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-006]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-006";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = "QA Card Label To Remove";
const LABEL_NAME = `QA Label ${Date.now()}`;
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición DELETE quite una label vinculada a una tarjeta sin eliminar la tarjeta @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let label;

  // Precondición: tarjeta con una label ya vinculada
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME);
    label = await createLabel(board.boardId, LABEL_NAME);
    const linkRes = await requestManager.put(endpoints.cards.byId(card.id), { idLabels: label.id });
    expect(linkRes.status).toBe(HTTP_OK);
  });

  it("desvincula la label y la tarjeta queda sin labels", async () => {
    // Acción
    const deleteRes = await requestManager.delete(endpoints.cards.label(card.id, label.id));
    logger.info("test:action", { test: TEST_ID, cardId: card.id, labelId: label.id, status: deleteRes.status });

    // Validación: GET de la tarjeta
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const fetched = await getRes.json();
    const labelRes = await requestManager.get(endpoints.labels.byId(label.id));
    const labelAfter = await labelRes.json();

    // 1. Status code
    expect(deleteRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);
    expect(labelRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(fetched.id).toBe(card.id);
    expect(fetched.idLabels).toEqual([]);
    expect(fetched.labels).toEqual([]);

    // 3. Schema
    assertSchema(cardSchema, fetched);

    // 4. Integridad de datos: la tarjeta sigue intacta
    expect(fetched.idLabels).not.toContain(label.id);
    expect(labelAfter.id).toBe(label.id); // la label sigue existiendo en el tablero
    expect(labelAfter.name).toBe(LABEL_NAME);
    expect(fetched.name).toBe(CARD_NAME);
    expect(fetched.idList).toBe(card.idList);
    expect(fetched.closed).toBe(false);
  });
});