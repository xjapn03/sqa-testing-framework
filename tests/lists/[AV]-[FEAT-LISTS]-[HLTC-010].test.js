import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { createList } from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";

const requestManager = RequestManager.getInstance();

import { createCardInList } from "../../shared/support/helpers.js";

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-010]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-010";
const LIST_NAME = "Cards List";
const CARD_NAME = "QA Card to Archive";
const EXPECTED_OPEN_CARDS = 0;

describe(`${TEST_ID} Verificar que una petición POST archive todas las tarjetas de una lista @priority:medium`, 
    { tags: ["functional", "regression"] }, 
    () => {
    const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
    let listId;

    beforeAll(async () => {
        listId = (await createList(board.boardId, LIST_NAME)).id;
        const card = await createCardInList(listId, CARD_NAME);
        expect(card.id).toBeTruthy();
    });

    it("archiva las tarjetas y la lista queda sin tarjetas abiertas", async () => {
        // Acción
        const postRes = await requestManager.post(`${endpoints.lists.byId(listId)}/archiveAllCards`);
        logger.info("test:action", { test: TEST_ID, listId, status: postRes.status });

        // Validación independiente
        const cardsRes = await requestManager.get(`${endpoints.lists.byId(listId)}/cards`);
        const openCards = await cardsRes.json();

        // 1. Status code
        expect(postRes.status).toBe(HTTP_STATUS.OK);
        expect(cardsRes.status).toBe(HTTP_STATUS.OK);

        // 2. Integridad de datos
        expect(openCards).toHaveLength(EXPECTED_OPEN_CARDS);
    });
});