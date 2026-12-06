import { endpoints } from "../../shared/api/endpoints.js";
import { HTTP_STATUS } from "../../shared/core/constants.js";
import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { listSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[AV]-[FEAT-LISTS]-[HLTC-001]";
const BOARD_NAME_PREFIX = "QA3-T3-Lists-HLTC-001";
const LIST_NAME = "QA List Alejandra";
const EXPECTED_CLOSED = false;

describe(`${TEST_ID} Verificar que una petición POST cree una lista nueva en el tablero @priority:high @type:acceptance`,
  { tags: ["acceptance", "smoke"] },
  () => {
  // Precondición y limpieza: tablero aislado (hook común)
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);

  it("crea la lista y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post(endpoints.lists.root, { name: LIST_NAME, idBoard: board.boardId });
    const created = await createRes.json();
    logger.info("test:action", { test: TEST_ID, listId: created.id });

    // Validación independiente: GET de la lista creada
    const getRes = await requestManager.get(endpoints.lists.byId(created.id));
    const fetched = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(HTTP_STATUS.OK);
    expect(getRes.status).toBe(HTTP_STATUS.OK);

    // 2. Body
    expect(created.name).toBe(LIST_NAME);
    expect(created.idBoard).toBe(board.boardId);
    expect(created.closed).toBe(EXPECTED_CLOSED);

    // 3. Schema
    assertSchema(listSchema, created);
    assertSchema(listSchema, fetched);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(LIST_NAME);
    expect(fetched.idBoard).toBe(board.boardId);
  });
});