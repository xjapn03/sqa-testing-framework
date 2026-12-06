import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { memberSchema } from "../../shared/core/schemas.js";
import { getMember } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";
import { assertSchema } from "../../shared/support/schema-validator.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-007]";
const INVALID_TOKEN = "invalid-token";
const INVALID_BIO = `QA3-T3-invalid-token-${Date.now()}`;
const INVALID_TOKEN_PATTERN = /invalid app token|invalid token|unauthorized/i;
const HTTP_UNAUTHORIZED = 401;

describe(`${TEST_ID} Verificar que actualizar el miembro con un token inválido sea rechazado @priority:high @type:negative`, { tags: ["negative", "regression"] }, () => {
  it("rechaza la actualización con token inválido y no cambia el perfil", async () => {
    // Precondición: estado actual del perfil
    const before = await getMember();
    assertSchema(memberSchema, before);
    logger.info("test:precondition", { test: TEST_ID, memberId: before.id });

    // Acción: PUT con key válida y token inválido
    const res = await requestManager.put(
      endpoints.members.byId(before.id),
      { bio: INVALID_BIO, key: config.key, token: INVALID_TOKEN },
      { auth: false }
    );
    const text = await res.text();
    logger.info("test:action", { test: TEST_ID, status: res.status, auth: false });

    // Validación independiente: el perfil no cambió
    const after = await getMember();

    // 1. Status code
    expect(res.status).toBe(HTTP_UNAUTHORIZED);

    // 2. Body: Trello responde el error en texto plano
    expect(text).toMatch(INVALID_TOKEN_PATTERN);
    expect(text.length).toBeGreaterThan(0);
    expect(text).not.toContain("username");
    expect(text).not.toContain("bio");

    // 3. Schema del perfil consultado antes y después
    assertSchema(memberSchema, after);

    // 4. Integridad de datos
    expect(after.id).toBe(before.id);
    expect(after.bio).toBe(before.bio);
    expect(after.bio).not.toBe(INVALID_BIO);
  });
});
