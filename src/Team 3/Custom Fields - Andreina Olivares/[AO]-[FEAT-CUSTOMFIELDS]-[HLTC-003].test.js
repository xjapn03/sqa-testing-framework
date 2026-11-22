import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { useTempBoard } from "../shared/hooks.js";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-003] Verificar respuesta de error al enviar un POST con parámetros obligatorios faltantes @priority:medium @type:functional", () => {
  // 0.1 Precondición - Crear tablero
  const board = useTempBoard("AO-FEAT-CUSTOMFIELDS-HLTC-003", "QA-Board-HLTC-003");

  it("debería retornar un código de error (400 o 422) al omitir parámetros obligatorios en el POST", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(`boards/${board.boardId}`);
    expect(boardCheckRes.status).toBe(200);

    // 2.1 Acción - POST omitiendo parámetros obligatorios
    const createRes = await requestManager.post("customFields", {
      idModel: board.boardId,
      modelType: "board",
    });

    // 1. Status code de error esperado
    expect([400]).toContain(createRes.status);

    // 2. Body / Respuesta en texto plano que envía Trello ante el error
    const errorText = await createRes.text();
    expect(errorText).toBeDefined();
    expect(errorText.length).toBeGreaterThan(0);
  });
});