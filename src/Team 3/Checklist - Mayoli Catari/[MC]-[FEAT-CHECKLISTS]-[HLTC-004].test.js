import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { RequestManager } from "../shared/RequestManager.js";
import { createCard, deleteCard, cleanupBoard } from "../shared/helpers.js";
import { checklistSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();

describe("[MC]-[FEAT-CHECKLISTS]-[HLTC-004] Verificar que se pueda renombrar una checklist @priority:high @type:acceptance", () => {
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

  it("cambia el nombre de una checklist y verifica el valor guardado", async () => {
    // 1.2 Precondition - Crear checklist (base)
    const createRes = await requestManager.post("checklists", {
      idCard: card.id,
      name: "Checklist QA",
    });
    expect(createRes.status).toBe(200);
    checklist = await createRes.json();

    // 2.1 Action - PUT actualizar nombre
    const updateRes = await requestManager.put(`checklists/${checklist.id}`, {
      name: "Checklist QA Updated",
    });
    const updated = await updateRes.json();

    // 3.1 Read-back - GET consultar el nombre actualizado
    const getRes = await requestManager.get(`checklists/${checklist.id}`);
    const getBody = await getRes.json();

    // 1. Status code
    expect(updateRes.status).toBe(200);
    expect(getRes.status).toBe(200);

    // 2. Body
    expect(updated.name).toBe("Checklist QA Updated");
    expect(getBody.name).toBe("Checklist QA Updated");

    // 3. Schema
    expect(checklistSchema.safeParse(updated).success).toBe(true);
    expect(checklistSchema.safeParse(getBody).success).toBe(true);

    // 4. Data Integrity
    expect(updated.id).toBe(checklist.id);
    expect(updated.idCard).toBe(card.id);
    expect(getBody.id).toBe(checklist.id);
    expect(getBody.name).not.toBe("Checklist QA");

    // 4.1 Clean up - DELETE de la checklist
    const deleteRes = await requestManager.delete(`checklists/${checklist.id}`);
    expect(deleteRes.status).toBe(200);
  });
});