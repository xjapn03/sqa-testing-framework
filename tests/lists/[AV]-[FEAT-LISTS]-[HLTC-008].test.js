import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { listSchema } from "../../shared/core/schemas.js";
import { createList } from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-008]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-008";
const FIRST_LIST_NAME = "First List";
const SECOND_LIST_NAME = "Second List";
const POSITION_TOP = "top";
const FIRST_INDEX = 0;
const SECOND_INDEX = 1;

describe(`${TEST_ID} Verificar que una petición PUT con pos=top reordene las listas del tablero @priority:medium`, 
    { tags: ["functional", "regression"] }, 
    () => {
    const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
    let firstId;
    let secondId;

    beforeAll(async () => {
        firstId = (await createList(board.boardId, FIRST_LIST_NAME)).id;
        secondId = (await createList(board.boardId, SECOND_LIST_NAME)).id;
    });

    it("la lista movida a top pasa a ser la primera", async () => {
        // Acción
        const putRes = await requestManager.put(endpoints.lists.byId(secondId), { pos: POSITION_TOP });
        const updated = await putRes.json();
        logger.info("test:action", { test: TEST_ID, listId: secondId });

        // Validación independiente
        const listsRes = await requestManager.get(endpoints.boards.lists(board.boardId));
        const lists = await listsRes.json();

        // 1. Status code
        expect(putRes.status).toBe(HTTP_STATUS.OK);
        expect(listsRes.status).toBe(HTTP_STATUS.OK);

        // 2. Body
        expect(updated.name).toBe(SECOND_LIST_NAME);

        // 3. Schema
        assertSchema(listSchema, updated);

        // 4. Integridad de datos
        expect(lists[FIRST_INDEX].id).toBe(secondId);
        expect(lists[SECOND_INDEX].id).toBe(firstId);
    });
});