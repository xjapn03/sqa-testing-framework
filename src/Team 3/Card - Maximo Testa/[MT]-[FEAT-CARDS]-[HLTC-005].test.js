import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { z } from "zod";
import { trello } from "../shared/client.js";
import { config } from "../shared/config.js";
import { createCard, deleteCard } from "../shared/helpers.js";

// Respuesta de Trello al borrar una tarjeta: {"limits":{}}
const deleteResponseSchema = z.object({ limits: z.object({}) }).strict();

describe("[MT]-[FEAT-CARDS]-[HLTC-005] Verificar que una petición DELETE elimine permanentemente la tarjeta del tablero @priority:high @type:acceptance", () => {
  let card;
  let cardsBefore;

  // Precondicion: tarjeta existente
  beforeAll(async () => {
    card = await createCard();
    const list = await (await trello.get(`lists/${config.idList}/cards`)).json();
    cardsBefore = list.length;
  });

  // Limpieza de seguridad: si el test falla antes del DELETE, la tarjeta no queda molestando
  afterAll(async () => {
    await deleteCard(card.id);
  });

  it("elimina la tarjeta y ya no se puede recuperar", async () => {
    // Acción
    const delRes = await trello.delete(`cards/${card.id}`);
    const delBody = await delRes.json();

    // Validacion: GET de la tarjeta borrada y estado de la lista
    const getRes = await trello.get(`cards/${card.id}`);
    const getText = await getRes.text();
    const listAfter = await (await trello.get(`lists/${config.idList}/cards`)).json();

    // 1. Status code
    expect(delRes.status).toBe(200);
    expect(getRes.status).toBe(404);

    // 2. Body
    expect(delBody).toHaveProperty("limits");
    expect(delBody).not.toHaveProperty("id");
    expect(getText).toBe("The requested resource was not found.");
    expect(getText).not.toContain(card.name);

    // 3. Schema
    expect(delRes.headers.get("content-type")).toContain("application/json");
    expect(deleteResponseSchema.safeParse(delBody).success).toBe(true);
    expect(getRes.headers.get("content-type")).toContain("text/plain");

    // 4. Integridad de datos: la tarjeta desaparecio de la lista
    expect(listAfter.map((c) => c.id)).not.toContain(card.id);
  });
});