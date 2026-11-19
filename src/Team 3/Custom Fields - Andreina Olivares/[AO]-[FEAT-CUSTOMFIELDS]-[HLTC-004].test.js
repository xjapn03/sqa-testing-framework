import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { customFieldSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[AO]-[FEAT-CUSTOMFIELDS]-[HLTC-004] Verificar comportamiento del POST con valores limite en la longitud del nombre del Custom Field @priority:low @type:functional", () => {
  let board;
  let customField;

  beforeAll(async () => {
    // 0.1 Precondición - Crear tablero
    const boardRes = await requestManager.post("boards", {
      name: `QA Board HLTC-004 - ${Date.now()}`,
      defaultLists: false,
    });
    board = await boardRes.json();
  });

  afterAll(async () => {
    // 9.1 Clean up - Eliminar el tablero al finalizar
    if (board?.id) {
      await requestManager.delete(`boards/${board.id}`);
    }
  });

  it("debería manejar valores límite en la longitud del nombre del custom field, validarlo en read-back y eliminarlo", async () => {
    // 0.2 Precondición - Verificar tablero activo
    const boardCheckRes = await requestManager.get(`boards/${board.id}`);
    expect(boardCheckRes.status).toBe(200);

    // Cadena extensa para Boundary Value Analysis (> 250 caracteres)
    const boundaryName =
      "This is an exceptionally long custom field name, created for software quality assurance QA testing to verify server behavior and limits when exceeding the string lengths permitted by the Trello API, using extreme values and boundary testing within the environment";

    // 2.1 Acción - POST creando custom field con longitud límite en el nombre
    const createRes = await requestManager.post("customFields", {
      name: boundaryName,
      idModel: board.id,
      modelType: "board",
      type: "text",
      pos: "top",
    });

    // Trello acepta la petición (200) truncando el exceso o rechaza si supera el límite duro (400)
    expect([200, 400]).toContain(createRes.status);

    if (createRes.status === 200) {
      customField = await createRes.json();

      // 3.1 Read-back - GET para verificar el campo creado
      const getRes = await requestManager.get(`customFields/${customField.id}`);
      expect(getRes.status).toBe(200);
      const getBody = await getRes.json();

      // 1. Status code, 2. Body y 3. Schema con Zod
      expect(getBody).toHaveProperty("id", customField.id);
      expect(customFieldSchema.safeParse(getBody).success).toBe(true);

      // 4. Integridad de datos 
      const persistedName = (getBody.display && getBody.display.name) || getBody.name;
      expect(typeof persistedName).toBe("string");
      expect(persistedName.length).toBeGreaterThanOrEqual(10);
      expect(boundaryName.startsWith(persistedName)).toBe(true);

      // 4.1 Clean up - DELETE del custom field
      const deleteRes = await requestManager.delete(`customFields/${customField.id}`);
      expect(deleteRes.status).toBe(200);
    } else {
      const errorText = await createRes.text();
      expect(errorText.length).toBeGreaterThan(0);
    }
  });
});