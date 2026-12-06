import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, afterAll } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardBackgroundSchema } from "../../shared/core/schemas.js";
import { deleteBoardBackground } from "../../shared/support/helpers.js";
import { membersTestData } from "../../shared/fixtures/test-data.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-009]";
const CUSTOM_FILTER = "custom";
const DEFAULT_FILTER = "default";
const INVALID_FILTER = "bogus";
const INVALID_FILTER_PATTERN = /invalid value for filter/i;
const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;

describe(`${TEST_ID} Verificar el listado de backgrounds del miembro con filtros custom, default e inválido @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  let backgroundId;

  // Limpieza
  afterAll(async () => {
    if (backgroundId) {
      await deleteBoardBackground(backgroundId);
      logger.info("test:cleanup", { test: TEST_ID, backgroundId });
      backgroundId = null;
    }
  });

  it("distingue los backgrounds custom de los default y rechaza un filtro inválido", async () => {
    // Precondición/Acción: subir un background custom
    const form = new FormData();
    form.append(
      "file",
      new Blob([Buffer.from(membersTestData.backgroundPngBase64, "base64")], {
        type: "image/png",
      }),
      membersTestData.backgroundFileName
    );

    const createRes = await requestManager.post(
      endpoints.members.boardBackgrounds(config.idMember),
      {},
      { formData: form }
    );
    const created = await createRes.json();
    backgroundId = created.id;
    logger.info("test:action", { test: TEST_ID, backgroundId });

    // Acción: consultar con cada filtro
    const customRes = await requestManager.get(
      endpoints.members.boardBackgrounds(config.idMember),
      { filter: CUSTOM_FILTER }
    );
    const custom = await customRes.json();

    const defaultRes = await requestManager.get(
      endpoints.members.boardBackgrounds(config.idMember),
      { filter: DEFAULT_FILTER }
    );
    const defaults = await defaultRes.json();

    const invalidRes = await requestManager.get(
      endpoints.members.boardBackgrounds(config.idMember),
      { filter: INVALID_FILTER }
    );
    const invalidText = await invalidRes.text();

    // 1. Status code
    expect(createRes.status).toBe(HTTP_OK);
    expect(customRes.status).toBe(HTTP_OK);
    expect(defaultRes.status).toBe(HTTP_OK);
    expect(invalidRes.status).toBe(HTTP_BAD_REQUEST);

    // 2. Body
    expect(Array.isArray(custom)).toBe(true);
    expect(custom.some((item) => item.id === backgroundId)).toBe(true);
    expect(Array.isArray(defaults)).toBe(true);
    expect(defaults.every((item) => item.type === "default")).toBe(true);
    expect(defaults.some((item) => item.id === backgroundId)).toBe(false);
    expect(invalidText).toMatch(INVALID_FILTER_PATTERN);

    // 3. Schema
    assertSchema(boardBackgroundSchema, created);

    // 4. Integridad de datos: el background custom no aparece entre los default
    expect(custom.length).toBeGreaterThan(0);
    expect(defaults.length).toBeGreaterThan(0);

    // Limpieza del background dentro del test
    const deleteRes = await deleteBoardBackground(backgroundId);
    expect(deleteRes.status).toBe(HTTP_OK);
    logger.info("test:cleanup", { test: TEST_ID, backgroundId });
    backgroundId = null;
  });
});
