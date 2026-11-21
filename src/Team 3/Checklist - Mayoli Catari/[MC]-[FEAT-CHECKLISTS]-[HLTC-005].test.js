import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { createCard, deleteCard, cleanupBoard } from "../shared/helpers.js";
import { cardChecklistsSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[MC]-[FEAT-CHECKLISTS]-[HLTC-005] Verificar que se elimine una checklist @priority:high @type:acceptance", () => {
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

  it("elimina la checklist y verifica que ya no se puede consultar", async () => {
    // 1.2 Precondition - Crear checklist base
    const createRes = await requestManager.post("checklists", {
      idCard: card.id,
      name: "Checklist QA",
    });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();
    const checklistId = checklist.id;

    // 2.1 Action - DELETE eliminar checklist
    const deleteRes = await requestManager.delete(`checklists/${checklistId}`);
    const deleteBody = await deleteRes.text();

    // 3.1 Read-back - GET verificar que ya no existe
    const getRes = await requestManager.get(`checklists/${checklistId}`);
    const getCardRes = await requestManager.get(`cards/${card.id}`);
    const getCardBody = await getCardRes.json();

    // 1. Status code
    expect(deleteRes.status).toBe(200);
    expect(getRes.status).toBe(404);
    expect(getCardRes.status).toBe(200);

    // 2. Body
    //Verificar que la respuesta de eliminacion sea valida
    expect(typeof deleteBody).toBe("string");
    expect(getCardBody.idChecklists).not.toContain(checklistId);

    // 3. Schema
    // Verificar que la tarjeta tenga la estructura esperada
    expect(cardChecklistsSchema.safeParse(getCardBody).success).toBe(true);

    // 4. Data Integrity
    expect(checklistId).toBe(checklist.id);
    expect(getCardBody.id).toBe(card.id);
    expect(getCardBody.idChecklists).not.toContain(checklistId);
  });
});