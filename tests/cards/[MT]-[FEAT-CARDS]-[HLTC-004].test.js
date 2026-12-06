import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { cardSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchemaInvalid } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-004]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-004";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = `QA Negative Card ${Date.now()}`;
const CARD_DESC = `Created without idList ${Date.now()}`;
const EXPECTED_ERROR_TEXT = "invalid value for idList";
const CONTENT_TYPE_TEXT = "text/plain";
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;

describe(`${TEST_ID} Verificar que una petición POST no cree una tarjeta nueva si se omite el campo obligatorio idList @priority:high @type:negative,validation`, { tags: ["negative", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado 
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let list;

  // Precondición: la lista de pruebas es accesible
  beforeAll(async () => {
    list = await createList(board.boardId, LIST_NAME);
    const res = await requestManager.get(endpoints.lists.cards(list.id));
    expect(res.status).toBe(HTTP_OK);
  });

  it("rechaza la petición sin idList y no crea ninguna tarjeta", async () => {
    // Acción: POST sin el campo obligatorio idList
    const res = await requestManager.post(endpoints.cards.root, { name: CARD_NAME, desc: CARD_DESC });
    const text = await res.text();
    logger.info("test:action", { test: TEST_ID, status: res.status });

    // Validación: estado real de la lista
    const listAfter = await (await requestManager.get(endpoints.lists.cards(list.id))).json();

    // 1. Status code
    expect(res.status).toBe(HTTP_BAD_REQUEST);

    // 2. Body: Trello responde el error en texto plano
    expect(text).toBe(EXPECTED_ERROR_TEXT);
    expect(text).not.toContain(CARD_NAME);

    // 3. Schema / formato: la respuesta no es una tarjeta sino texto plano
    expect(res.headers.get("content-type")).toContain(CONTENT_TYPE_TEXT);
    assertSchemaInvalid(cardSchema, text);

    // 4. Integridad de datos: ninguna tarjeta tiene el nombre ni la descripción enviados
    expect(listAfter.map((c) => c.name)).not.toContain(CARD_NAME);
    expect(listAfter.map((c) => c.desc)).not.toContain(CARD_DESC);
  });
});