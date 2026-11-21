import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { createCard, deleteCard, cleanupBoard } from "../shared/helpers.js";
import { checklistSchema, checkItemSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[MC]-[FEAT-CHECKLISTS]-[HLTC-003] Verificar que un elemento quede marcado como completado @priority:high @type:acceptance", () => {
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

  it("marca un check item como completado y comprueba el cambio", async () => {
    // 1.2 Precondition - Crear checklist y check item
    const createRes = await requestManager.post("checklists", {
      idCard: card.id,
      name: "Checklist QA",
    });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();
    const addRes = await requestManager.post(`checklists/${checklist.id}/checkItems`, {
      name: "prueba",
    });
    expect(addRes.status).toBe(200);
    const createdItem = await addRes.json();

    // 2.1 Action - PUT completar el elemento
    const updateRes = await requestManager.put(`cards/${card.id}/checkItem/${createdItem.id}`, {
      state: "complete",
    });
    const updatedItem = await updateRes.json();

    // 3.1 Read-back - GET verificar el estado guardado
    const getRes = await requestManager.get(`checklists/${checklist.id}`);
    const getBody = await getRes.json();
    const savedItem = getBody.checkItems.find((i) => i.id === createdItem.id);

    // 1. Status code
    expect(updateRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updatedItem.state).toBe("complete");
    expect(savedItem?.state).toBe("complete");

    // 3. Schema
    expect(checkItemSchema.safeParse(updatedItem).success).toBe(true);
    expect(checklistSchema.safeParse(getBody).success).toBe(true);

    // 4. Data Integrity
    expect(updatedItem.id).toBe(createdItem.id);
    expect(updatedItem.idChecklist).toBe(checklist.id);
    expect(savedItem.id).toBe(createdItem.id);

    // 4.1 Clean up - DELETE de la checklist
    const deleteRes = await requestManager.delete(`checklists/${checklist.id}`);
    expect(deleteRes.status).toBe(200);
  });
});