import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import {
  createTempListContext,
  cleanupBoard,
  createCardInList,
} from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-002] Verificar que una petición PUT actualice el nombre y la descripción de una tarjeta @priority:high @type:acceptance", () => {
  const newName = `QA Updated Card ${Date.now()}`;
  const newDesc = "Updated from Vitest";
  let ctx;
  let card;

  // Precondición: tarjeta existente
  beforeAll(async () => {
    ctx = await createTempListContext();
    card = await createCardInList(ctx.list.id);
  });

  // Limpieza
  afterAll(async () => {
    if (ctx?.board?.id) {
      await cleanupBoard(ctx.board.id);
    }
  });

  it("actualiza los datos y el cambio persiste", async () => {
    // Accion
    const putRes = await requestManager.put(`cards/${card.id}`, { name: newName, desc: newDesc });
    const updated = await putRes.json();

    // Validacion: GET de la tarjeta actualizada
    const getRes = await requestManager.get(`cards/${card.id}`);
    const fetched = await getRes.json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updated.id).toBe(card.id);
    expect(updated.name).toBe(newName);
    expect(updated.desc).toBe(newDesc);
    expect(updated.closed).toBe(false);
    expect(updated.idList).toBe(ctx.list.id);

    // 3. Schema
    expect(cardSchema.safeParse(updated).success).toBe(true);
    expect(cardSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos: el cambio persistio y lo anterior se modifico
    expect(fetched.name).toBe(newName);
    expect(fetched.desc).toBe(newDesc);
    expect(fetched.name).not.toBe(card.name);
    expect(fetched.idBoard).toBe(ctx.board.id);
  });
});