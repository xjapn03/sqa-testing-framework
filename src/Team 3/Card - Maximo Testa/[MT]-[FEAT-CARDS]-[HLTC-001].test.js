import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import { useTempBoard } from "../shared/hooks.js";
import { createList } from "../shared/helpers.js";
import { logger } from "../shared/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-001]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-001";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = `QA Test Card ${Date.now()}`;
const CARD_DESC = "Created from Vitest";
const CARD_URL_FRAGMENT = "trello.com/c/";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición POST cree una tarjeta nueva en la lista @priority:high @type:acceptance`, () => {
  // Precondición y limpieza: tablero aislado 
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let list;

  // Precondición: la lista existe
  beforeAll(async () => {
    list = await createList(board.boardId, LIST_NAME);
  });

  it("crea la tarjeta y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post("cards", {
      idList: list.id,
      name: CARD_NAME,
      desc: CARD_DESC,
    });
    const created = await createRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: created.id });

    // Validación: GET de la tarjeta creada
    const getRes = await requestManager.get(`cards/${created.id}`);
    const fetched = await getRes.json();
    const listAfter = await (
      await requestManager.get(`lists/${list.id}/cards`)
    ).json();

    // 1. Status code
    expect(createRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(created.name).toBe(CARD_NAME);
    expect(created.desc).toBe(CARD_DESC);
    expect(created.idList).toBe(list.id);
    expect(created.closed).toBe(false);
    expect(created.idLabels).toEqual([]);
    expect(created.url).toContain(CARD_URL_FRAGMENT);

    // 3. Schema
    expect(cardSchema.safeParse(created).success).toBe(true);
    expect(cardSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(CARD_NAME);
    expect(listAfter.map((c) => c.id)).toContain(created.id);
  });
});