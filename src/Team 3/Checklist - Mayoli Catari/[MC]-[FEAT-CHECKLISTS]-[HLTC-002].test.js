import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { createCard, deleteCard, cleanupBoard } from "../shared/helpers.js";
import { checklistSchema, checkItemSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[MC]-[FEAT-CHECKLISTS]-[HLTC-002] Verificar que se agregue un elemento a una checklist @priority:high @type:acceptance", () => {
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

  it("agrega un check item y verifica que aparece en la checklist", async () => {
    // 1.2 Precondition - Crear checklist base
    const createRes = await requestManager.post("checklists", {
      idCard: card.id,
      name: "Checklist QA",
    });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();

    // 2.1 Action - POST agregar check item
    const addRes = await requestManager.post(`checklists/${checklist.id}/checkItems`, {name: "prueba"});
    const item = await addRes.json();

    // 3.1 Read-back - GET consultar la checklist con el elemento
    const getRes = await requestManager.get(`checklists/${checklist.id}`);
    const getBody = await getRes.json();
    const savedItem = getBody.checkItems.find((i) => i.id === item.id);

    // 1. Status code
    expect(addRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(item.name).toBe("prueba");
    expect(item.state).toBe("incomplete");
    expect(savedItem).toBeDefined();

    // 3. Schema
    expect(checkItemSchema.safeParse(item).success).toBe(true);
    expect(checklistSchema.safeParse(getBody).success).toBe(true);

    // 4. Data Integrity
    expect(item.idChecklist).toBe(checklist.id);
    expect(savedItem.id).toBe(item.id);
    expect(savedItem.name).toBe("prueba");

    // 4.1 Clean up - DELETE de la checklist
    const deleteRes = await requestManager.delete(`checklists/${checklist.id}`);
    expect(deleteRes.status).toBe(200);
  });
});