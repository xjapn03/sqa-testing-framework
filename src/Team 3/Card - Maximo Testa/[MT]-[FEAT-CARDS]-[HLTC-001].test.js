import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { config } from "../shared/config.js";
import { cardSchema } from "../shared/schemas.js";
import { deleteCard } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[MT]-[FEAT-CARDS]-[HLTC-001] Verificar que una petición POST cree una tarjeta nueva en la lista @priority:high @type:acceptance", () => {
  const cardName = `QA Test Card ${Date.now()}`;
  const cardDesc = "Created from Vitest";
  let createdId;

  // Precondición: la lista existe
  beforeAll(async () => {
    const res = await requestManager.get(`lists/${config.idList}/cards`);
    expect(res.status).toBe(200);
  });

  // Limpieza
  afterAll(async () => {
    if (createdId) await deleteCard(createdId);
  });

  it("crea la tarjeta y queda disponible al consultarla", async () => {
    // Acción
    const createRes = await requestManager.post("cards", {
      idList: config.idList,
      name: cardName,
      desc: cardDesc,
    });
    const created = await createRes.json();
    createdId = created.id;

    // Validacion independiente: GET de la tarjeta creada
    const getRes = await requestManager.get(`cards/${createdId}`);
    const fetched = await getRes.json();
    const listAfter = await (await requestManager.get(`lists/${config.idList}/cards`)).json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(created.name).toBe(cardName);
    expect(created.desc).toBe(cardDesc);
    expect(created.idList).toBe(config.idList);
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