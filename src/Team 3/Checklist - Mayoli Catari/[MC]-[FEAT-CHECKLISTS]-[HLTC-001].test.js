import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { createCard, deleteCard, cleanupBoard } from "../shared/helpers.js";
import { checklistSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[MC]-[FEAT-CHECKLISTS]-[HLTC-001] Verificar la creacion de una checklist dentro de una tarjeta @priority:high @type:acceptance", () => {
  let card;
  let checklist;

  beforeAll(async () => {
    // 0.1 Precondition - Crear una tarjeta temporal
    card = await createCard(`QA3 Test Card ${Date.now()}`);
    expect(card.id).toBeDefined();
  });

  afterAll(async () => {
    // 9.1 Clean up - Eliminar la tarjeta creada
    if (card?.id) {
      await deleteCard(card.id);
    }
    if (card?._tempBoardId) {
      await cleanupBoard(card._tempBoardId);
    }
  });

  it("crea una checklist y confirma que pertenece a la tarjeta", async () => {
    // 2.1 Action - POST crear checklist
    const createRes = await requestManager.post("checklists", {
      idCard: card.id,
      name: "Checklist QA",
    });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();

    // 3.1 Read-back - GET consultar la checklist creada
    const getRes = await requestManager.get(`checklists/${checklist.id}`);
    const getBody = await getRes.json();

    // 1. Status code
    expect(createRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(checklist.name).toBe("Checklist QA");
    expect(checklist.idCard).toBe(card.id);
    expect(checklist.checkItems).toEqual([]);

    // 3. Schema
    expect(checklistSchema.safeParse(checklist).success).toBe(true);
    expect(checklistSchema.safeParse(getBody).success).toBe(true);

    // 4. Data Integrity
    expect(getBody.id).toBe(checklist.id);
    expect(getBody.idCard).toBe(card.id);
    expect(getBody.name).toBe("Checklist QA");

    // 4.1 Clean up - DELETE de la checklist
    const deleteRes = await requestManager.delete(`checklists/${checklist.id}`);
    expect(deleteRes.status).toBe(200);
  });
});