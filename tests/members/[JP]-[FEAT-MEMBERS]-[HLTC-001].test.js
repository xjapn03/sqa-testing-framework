import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { memberSchema } from "../../shared/core/schemas.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-001]";
const MEMBER_FIELDS = "id,username,fullName,bio,url,avatarUrl";
const MEMBER_ID_PATTERN = /^[0-9a-f]{24}$/i;
const HTTP_OK = 200;

describe(`${TEST_ID} Verificar la consulta del perfil del miembro @priority:high @type:smoke`, { tags: ["functional", "smoke"] }, () => {
  it("devuelve el perfil con los campos solicitados", async () => {
    const res = await requestManager.get(endpoints.members.byId(config.idMember), {
      fields: MEMBER_FIELDS,
    });
    const body = await res.json();
    logger.info("test:action", { test: TEST_ID, memberId: body.id });

    const byIdRes = await requestManager.get(endpoints.members.byId(body.id), {
      fields: MEMBER_FIELDS,
    });
    const byId = await byIdRes.json();

    // 1. Status code
    expect(res.status).toBe(HTTP_OK);

    // 2. Body
    expect(body.username).toBeTruthy();
    expect(body.fullName).toBeTruthy();
    expect(body.id).toMatch(MEMBER_ID_PATTERN);

    // 3. Schema
    assertSchema(memberSchema, body);

    // 4. Integridad de datos
    expect(byIdRes.status).toBe(HTTP_OK);
    expect(byId.id).toBe(body.id);
    expect(byId.username).toBe(body.username);
  });
});
