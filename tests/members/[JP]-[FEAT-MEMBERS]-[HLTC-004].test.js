import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, afterAll } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { boardBackgroundSchema } from "../../shared/core/schemas.js";
import {
  deleteBoardBackground,
  listBoardBackgrounds,
} from "../../shared/support/helpers.js";
import { membersTestData } from "../../shared/fixtures/test-data.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-004]";
const BACKGROUND_FILTER = "custom";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar la subida de un background de tablero @priority:high @type:acceptance`, { tags: ["acceptance", "regression"] }, () => {
  let backgroundId;

  // Limpieza
  afterAll(async () => {
    if (backgroundId) {
      await deleteBoardBackground(backgroundId);
      logger.info("test:cleanup", { test: TEST_ID, backgroundId });
      backgroundId = null;
    }
  });

  it("sube el background y aparece en el listado", async () => {
    const form = new FormData();
    form.append(
      "file",
      new Blob([Buffer.from(membersTestData.backgroundPngBase64, "base64")], {
        type: "image/png",
      }),
      membersTestData.backgroundFileName
    );

    // Acción
    const createRes = await requestManager.post(
      endpoints.members.boardBackgrounds(config.idMember),
      {},
      { formData: form }
    );
    const created = await createRes.json();
    backgroundId = created.id;
    logger.info("test:action", { test: TEST_ID, backgroundId });

    // Validación independiente: aparece en el listado de custom
    const backgrounds = await listBoardBackgrounds(BACKGROUND_FILTER);

    // 1. Status code
    expect(createRes.status).toBe(HTTP_OK);

    // 2. Body
    expect(created.id).toBeTruthy();

    // 3. Schema
    assertSchema(boardBackgroundSchema, created);

    // 4. Integridad de datos
    expect(Array.isArray(backgrounds)).toBe(true);
    expect(backgrounds.some((item) => item.id === backgroundId)).toBe(true);
  });
});
