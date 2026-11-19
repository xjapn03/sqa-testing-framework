import { describe, it, expect, afterAll } from "vitest";
import { config } from "../shared/config.js";
import { RequestManager } from "../shared/RequestManager.js";
import { boardBackgroundSchema } from "../shared/schemas.js";
import {
  deleteBoardBackground,
  listBoardBackgrounds,
} from "../shared/helpers.js";
import { membersTestData } from "../shared/test-data.js";

const requestManager = RequestManager.getInstance();

describe("[JP]-[FEAT-MEMBERS]-[HLTC-004] Verificar la subida de un background de tablero @priority:high @type:acceptance", () => {
  let backgroundId;

  // Limpieza
  afterAll(async () => {
    if (backgroundId) await deleteBoardBackground(backgroundId);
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
      `members/${config.idMember}/boardBackgrounds`,
      {},
      { formData: form }
    );
    const created = await createRes.json();
    backgroundId = created.id;

    // Validación independiente: aparece en el listado
    const backgrounds = await listBoardBackgrounds();

    // 1. Status code
    expect(createRes.status).toBe(200);

    // 2. Body
    expect(created.id).toBeTruthy();

    // 3. Schema
    expect(boardBackgroundSchema.safeParse(created).success).toBe(true);

    // 4. Integridad de datos
    expect(Array.isArray(backgrounds)).toBe(true);
    expect(backgrounds.some((item) => item.id === backgroundId)).toBe(true);
  });
});
