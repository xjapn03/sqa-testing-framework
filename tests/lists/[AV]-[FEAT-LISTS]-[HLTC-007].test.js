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

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-007]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-007";
const LIST_NAME = "UnarchiveTestList";
const ACTIVE = false;
const ARCHIVED = true;

describe(`${TEST_ID} Verificar que una petición PUT desarchive una lista (closed=false) @priority:medium`, 
    { tags: ["functional", "regression"] }, 
    () => {
    const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
    let listId;

    beforeAll(async () => {
        const list = await createList(board.boardId, LIST_NAME);
        listId = list.id;
        await requestManager.put(endpoints.lists.byId(listId), { closed: ARCHIVED });
    });

    it("desarchiva la lista y vuelve a aparecer entre las activas", async () => {
        // Acción
        const putRes = await requestManager.put(endpoints.lists.byId(listId), { closed: ACTIVE });
        const restored = await putRes.json();
        logger.info("test:action", { test: TEST_ID, listId });

        // Validación independiente
        const activeLists = await (await requestManager.get(endpoints.boards.lists(board.boardId))).json();

        // 1. Status code
        expect(putRes.status).toBe(HTTP_STATUS.OK);

        // 2. Body
        expect(restored.closed).toBe(ACTIVE);
        expect(restored.name).toBe(LIST_NAME);

        // 3. Schema
        assertSchema(listSchema, restored);

        // 4. Integridad de datos
        expect(restored.id).toBe(listId);
        expect(activeLists.map((l) => l.id)).toContain(listId);
    });
});