import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { cardSchema } from "../shared/schemas.js";
import {
  createTempListContext,
  cleanupBoard,
  createCardInList,
  createLabel,
} from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-003] Verificar que una petición PUT vincule una nueva label a una tarjeta previamente creada @priority:medium @type:acceptance,functional", () => {
  let ctx;
  let card;
  let label;

  // Precondicion: tarjeta y label creadas en el mismo tablero
  beforeAll(async () => {
    ctx = await createTempListContext();
    card = await createCardInList(ctx.list.id);
    label = await createLabel(ctx.board.id);
  });

  // Limpieza
  afterAll(async () => {
    if (ctx?.board?.id) {
      await cleanupBoard(ctx.board.id);
    }
  });

  it("vincula la label a la tarjeta y el vinculo persiste", async () => {
    // Accion
    const putRes = await requestManager.put(`cards/${card.id}`, { idLabels: label.id });
    const updated = await putRes.json();

    // Validacion: GET de la tarjeta
    const getRes = await requestManager.get(`cards/${card.id}`);
    const fetched = await getRes.json();

    // 1. Status code
    expect(putRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updated.id).toBe(card.id);
    expect(updated.idLabels).toEqual([label.id]);
    expect(updated.labels).toHaveLength(1);
    expect(updated.labels[0].id).toBe(label.id);
    expect(updated.labels[0].name).toBe(label.name);
    expect(updated.labels[0].color).toBe("green");

    // 3. Schema
    expect(cardSchema.safeParse(updated).success).toBe(true);
    expect(cardSchema.safeParse(fetched).success).toBe(true);

    // 4. Integridad de datos: la label sigue vinculada y pertenece al mismo tablero
    expect(fetched.idLabels).toContain(label.id);
    expect(fetched.labels[0].idBoard).toBe(ctx.board.id);
    expect(fetched.name).toBe(card.name);
    expect(fetched.closed).toBe(false);
  });
});