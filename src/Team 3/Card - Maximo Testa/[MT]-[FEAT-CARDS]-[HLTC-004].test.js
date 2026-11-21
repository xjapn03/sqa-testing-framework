import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import { createTempListContext, cleanupBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-004] Verificar que una petición POST no cree una tarjeta nueva si se omite el campo obligatorio idList @priority:high @type:security,negative", () => {
  const cardName = `QA Negative Card ${Date.now()}`;
  const cardDesc = `Created without idList ${Date.now()}`;
  let ctx;

  // Precondicion: la lista de pruebas es accesible
  beforeAll(async () => {
    ctx = await createTempListContext();
    const res = await requestManager.get(`lists/${ctx.list.id}/cards`);
    expect(res.status).toBe(200);
  });

  // Limpieza del tablero temporal
  afterAll(async () => {
    if (ctx?.board?.id) {
      await cleanupBoard(ctx.board.id);
    }
  });

  it("rechaza la petición sin idList y no crea ninguna tarjeta", async () => {
    // Acción: POST sin el campo obligatorio idList
    const res = await requestManager.post("cards", { name: cardName, desc: cardDesc });
    const text = await res.text();

    // Validacion: estado real de la lista
    const listAfter = await (await requestManager.get(`lists/${ctx.list.id}/cards`)).json();

    // 1. Status code
    expect(res.status).toBe(400);

    // 2. Body: Trello responde el error en texto plano
    expect(text).toBe("invalid value for idList");
    expect(text).not.toContain(cardName);

    // 3. Schema / formato: la respuesta no es una tarjeta sino que es texto plano
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(cardSchema.safeParse(text).success).toBe(false);

    // 4. Integridad de datos: ninguna tarjeta tiene el nombre ni la descripcion enviados
    expect(listAfter.map((c) => c.name)).not.toContain(cardName);
    expect(listAfter.map((c) => c.desc)).not.toContain(cardDesc);
  });
});