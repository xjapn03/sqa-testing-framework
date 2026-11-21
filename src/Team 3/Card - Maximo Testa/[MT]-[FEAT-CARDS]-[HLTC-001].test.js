import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import { createTempListContext, cleanupBoard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-001] Verificar que una petición POST cree una tarjeta nueva en la lista @priority:high @type:acceptance", () => {
  const cardName = `QA Test Card ${Date.now()}`;
  const cardDesc = "Created from Vitest";
  let ctx;
  let createdId;

 // Precondición: la lista existe 
  beforeAll(async () => {
    ctx = await createTempListContext();
  });

  // Limpieza 
  afterAll(async () => {
    if (ctx?.board?.id) {
      await cleanupBoard(ctx.board.id);
    }
  });

  it("crea la tarjeta y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post("cards", {
      idList: ctx.list.id,
      name: cardName,
      desc: cardDesc,
    });
    const created = await createRes.json();
    createdId = created.id;

    // Validación independiente: GET de la tarjeta creada
    const getRes = await requestManager.get(`cards/${createdId}`);
    const fetched = await getRes.json();
    const listAfter = await (
      await requestManager.get(`lists/${ctx.list.id}/cards`)
    ).json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(created.name).toBe(cardName);
    expect(created.desc).toBe(cardDesc);
    expect(created.idList).toBe(ctx.list.id);
    expect(created.closed).toBe(false);
    expect(created.idLabels).toEqual([]);
    expect(created.url).toContain("trello.com/c/");

    // 3. Schema
    expect(cardSchema.safeParse(created).success).toBe(true);
    expect(cardSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(cardName);
    expect(listAfter.map((c) => c.id)).toContain(createdId);
  });
});