import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect, beforeAll } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";
import { config } from "../../shared/core/config.js";
import { cardSchema, memberSchema } from "../../shared/core/schemas.js";
import { useTempBoard } from "../../shared/support/hooks.js";
import { createList, createCardInList } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema, assertSchemaArray } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[MT]-[FEAT-CARDS]-[HLTC-008]";
const BOARD_NAME_PREFIX = "QA3-T3-Cards-HLTC-008";
const LIST_NAME = "QA List Maximo";
const CARD_NAME = "QA Card With Member";
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar que una petición POST asigne un miembro a una tarjeta @priority:medium @type:functional`, { tags: ["functional", "regression"] }, () => {
  // Precondición y limpieza: tablero aislado
  const board = useTempBoard(TEST_ID, BOARD_NAME_PREFIX);
  let card;
  let member;

  // Precondición: tarjeta sin miembros y el id real del miembro autenticado
  beforeAll(async () => {
    const list = await createList(board.boardId, LIST_NAME);
    card = await createCardInList(list.id, CARD_NAME);
    const memberRes = await requestManager.get(endpoints.members.byId(config.idMember));
    member = await memberRes.json();
    expect(memberRes.status).toBe(HTTP_OK);
  });

  it("asigna el miembro a la tarjeta y la asignación persiste", async () => {
    // Acción
    const postRes = await requestManager.post(endpoints.cards.idMembers(card.id), { value: member.id });
    const assigned = await postRes.json();
    logger.info("test:action", { test: TEST_ID, cardId: card.id, memberId: member.id, status: postRes.status });

    // Validación: GET de la tarjeta y de sus miembros
    const getRes = await requestManager.get(endpoints.cards.byId(card.id));
    const fetched = await getRes.json();
    const membersRes = await requestManager.get(endpoints.cards.members(card.id));
    const members = await membersRes.json();

    // 1. Status code
    expect(postRes.status).toBe(HTTP_OK);
    expect(getRes.status).toBe(HTTP_OK);
    expect(membersRes.status).toBe(HTTP_OK);

    // 2. Body: Trello devuelve la lista de miembros de la tarjeta
    expect(Array.isArray(assigned)).toBe(true);
    expect(assigned).toHaveLength(1);
    expect(assigned[0].id).toBe(member.id);
    expect(assigned[0].username).toBe(member.username);

    // 3. Schema
    assertSchema(cardSchema, fetched);
    assertSchema(memberSchema, assigned[0]);
    assertSchemaArray(memberSchema, members);

    // 4. Integridad de datos
    expect(fetched.idMembers).toEqual([member.id]);
    expect(members.map((m) => m.id)).toEqual([member.id]);
    expect(fetched.name).toBe(CARD_NAME);
    expect(fetched.closed).toBe(false);
  });
});