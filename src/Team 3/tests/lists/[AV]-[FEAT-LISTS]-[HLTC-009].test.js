import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { listSchema } from "../../shared/core/schemas.js";
import { createList } from "../../shared/support/helpers.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-009]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-009";
const LIST_NAME = "No Auth List";
const EXPECTED_LISTS_COUNT = 0;

describe(`${TEST_ID} Verificar que una petición POST sin credenciales sea rechazada con 401 @priority:high`,
    { tags: ["negative", "smoke"] }, 
    () => {
    const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

    it("rechaza crear la lista y el tablero sigue vacío", async () => {
        // Acción
        const res = await requestManager.post(
        endpoints.lists.root,
        { name: LIST_NAME, idBoard: board.boardId },
        { auth: false }
        );
        const text = await res.text();
        logger.info("test:action", { test: TEST_ID, status: res.status });

        // Validación independiente
        const listsRes = await requestManager.get(endpoints.boards.lists(board.boardId));
        const lists = await listsRes.json();

        // 1. Status code
        expect(res.status).toBe(HTTP_STATUS.UNAUTHORIZED);

        // 2. Body
        expect(text.length).toBeGreaterThan(0);

        // 3. Integridad de datos
        expect(listsRes.status).toBe(HTTP_STATUS.OK);
        expect(lists).toHaveLength(EXPECTED_LISTS_COUNT);
    });
});