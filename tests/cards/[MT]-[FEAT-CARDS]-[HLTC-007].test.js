import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-007]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-007";
const LIST_NAME = "QA List Maximo";
const SOURCE_CARD_NAME = `QA Source Card ${Date.now()}`;
const SOURCE_CARD_DESC = "Description to be copied";
const KEEP_FROM_SOURCE = "all";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición POST con idCardSource copie una tarjeta existente @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let list;
  let source;

  // Precondición: tarjeta origen con descripción
  beforeAll(async () => {
    list = await createList(board.boardId, LIST_NAME);
    const created = await createCardInList(list.id, SOURCE_CARD_NAME);
    const putRes = await requestManager.put(endpoints.cards.byId(created.id), { desc: SOURCE_CARD_DESC });
    source = await putRes.json();
    expect(putRes.status).toBe(HTTP_OK);
  });

  it("crea una copia independiente con el mismo contenido", async () => {
    // Acción
    const copyRes = await requestManager.post(endpoints.cards.root, {
      idList: list.id,
      idCardSource: source.id,
      keepFromSource: KEEP_FROM_SOURCE,
    });
    const copy = await copyRes.json();
    logger.info("test:action", { test: TEST_ID, sourceId: source.id, copyId: copy.id, status: copyRes.status });

    // Validación: GET de la copia, del origen y de la lista
    const getCopyRes = await requestManager.get(endpoints.cards.byId(copy.id));
    const fetchedCopy = await getCopyRes.json();
    const getSourceRes = await requestManager.get(endpoints.cards.byId(source.id));
    const fetchedSource = await getSourceRes.json();
    const listAfter = await (
      await requestManager.get(endpoints.lists.cards(list.id))
    ).json();

    // 1. Status code
    expect(copyRes.status).toBe(HTTP_OK);
    expect(getCopyRes.status).toBe(HTTP_OK);
    expect(getSourceRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(copy.id).not.toBe(source.id);
    expect(copy.name).toBe(SOURCE_CARD_NAME);
    expect(copy.desc).toBe(SOURCE_CARD_DESC);
    expect(copy.idList).toBe(list.id);
    expect(copy.closed).toBe(false);

    // 3. Schema
    assertSchema(cardSchema, copy);
    assertSchema(cardSchema, fetchedCopy);

    // 4. Integridad de datos: ambas tarjetas coexisten y el origen no cambió
    expect(fetchedCopy.id).toBe(copy.id);
    expect(fetchedCopy.desc).toBe(SOURCE_CARD_DESC);
    expect(fetchedSource.name).toBe(SOURCE_CARD_NAME);
    expect(fetchedSource.desc).toBe(SOURCE_CARD_DESC);
    expect(listAfter.map((c) => c.id)).toEqual(expect.arrayContaining([source.id, copy.id]));
  });
});