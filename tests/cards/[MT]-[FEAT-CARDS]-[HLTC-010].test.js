import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { commentActionSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-010]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-010";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = "QA Card With Comment";
const COMMENT_TEXT = `QA comment ${Date.now()}`;
const COMMENT_TEXT_UPDATED = `QA comment edited ${Date.now()}`;
const COMMENT_TYPE = "commentCard";
const COMMENT_FILTER = "commentCard";
const HTTP_OK = 200;

const getComments = async (cardId) => {
  const res = await requestManager.get(endpoints.cards.actions(cardId), { filter: COMMENT_FILTER });
  return { status: res.status, body: await res.json() };
};

describe(`${TEST_ID} Verificar el ciclo de vida de un comentario en una tarjeta (crear, editar y eliminar) @priority:high @type:functional,acceptance`, { tags: ["functional", "acceptance", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;

  // Precondición: tarjeta sin comentarios
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME);
  });

  it("crea, edita y elimina el comentario y cada cambio se refleja en la tarjeta", async () => {
    // Acción: crear
    const createRes = await requestManager.post(endpoints.cards.comments(card.id), { text: COMMENT_TEXT });
    const created = await createRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id, commentId: created.id, step: "create" });
    const afterCreate = await getComments(card.id);

    // Acción: editar
    const updateRes = await requestManager.put(endpoints.cards.comment(card.id, created.id), { text: COMMENT_TEXT_UPDATED });
    const updated = await updateRes.json();
    logger.info("test:action", { test: TEST_ID, commentId: created.id, step: "update", status: updateRes.status });
    const afterUpdate = await getComments(card.id);

    // Acción: eliminar
    const deleteRes = await requestManager.delete(endpoints.cards.comment(card.id, created.id));
    logger.info("test:action", { test: TEST_ID, commentId: created.id, step: "delete", status: deleteRes.status });
    const afterDelete = await getComments(card.id);

    // 1. Status code
    expect(createRes.status).toBe(HTTP_OK);
    expect(afterCreate.status).toBe(HTTP_OK);
    expect(updateRes.status).toBe(HTTP_OK);
    expect(afterUpdate.status).toBe(HTTP_OK);
    expect(deleteRes.status).toBe(HTTP_OK);
    expect(afterDelete.status).toBe(HTTP_OK);

    // 2. Body
    expect(created.type).toBe(COMMENT_TYPE);
    expect(created.data.text).toBe(COMMENT_TEXT);
    expect(created.data.card.id).toBe(card.id);
    expect(updated.id).toBe(created.id);
    expect(updated.data.text).toBe(COMMENT_TEXT_UPDATED);

    // 3. Schema
    assertSchema(commentActionSchema, created);
    assertSchema(commentActionSchema, updated);

    // 4. Integridad de datos: el listado refleja cada etapa del ciclo
    expect(afterCreate.body.map((a) => a.id)).toContain(created.id);
    expect(afterCreate.body.find((a) => a.id === created.id).data.text).toBe(COMMENT_TEXT);
    expect(afterUpdate.body.find((a) => a.id === created.id).data.text).toBe(COMMENT_TEXT_UPDATED);
    expect(afterDelete.body.map((a) => a.id)).not.toContain(created.id);
  });
});