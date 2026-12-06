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

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-006]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-006";
const EXISTING_LIST_NAME = "Existing List";
const TOP_LIST_NAME = "Top List";
const POSITION_TOP = "top";
const EXPECTED_LISTS_COUNT = 2;
const FIRST_INDEX = 0;

describe(`${TEST_ID} Verificar que una petición POST con pos=top cree la lista en primer lugar @priority:medium`,
    { tags: ["functional", "regression"] }, 
    () => {
    const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

    beforeAll(async () => {
        await createList(board.boardId, EXISTING_LIST_NAME);
    });

    it("la lista creada con pos=top aparece primera en el tablero", async () => {
        // Acción
        const createRes = await requestManager.post(endpoints.lists.root, {
        name: TOP_LIST_NAME,
        idBoard: board.boardId,
        pos: POSITION_TOP,
        });
        const created = await createRes.json();
        logger.info("test:action", { test: TEST_ID, listId: created.id });

        // Validación independiente
        const listsRes = await requestManager.get(endpoints.boards.lists(board.boardId));
        const lists = await listsRes.json();

        // 1. Status code
        expect(createRes.status).toBe(HTTP_STATUS.OK);
        expect(listsRes.status).toBe(HTTP_STATUS.OK);

        // 2. Body
        expect(created.name).toBe(TOP_LIST_NAME);

        // 3. Schema
        assertSchema(listSchema, created);

        // 4. Integridad de datos
        expect(lists).toHaveLength(EXPECTED_LISTS_COUNT);
        expect(lists[FIRST_INDEX].id).toBe(created.id);
    });
});