import { endpoints } from "../../shared/api/endpoints.js";
import { describe, it, expect } from "vitest";
import { config } from "../../shared/core/config.js";
import { RequestManager } from "../../shared/api/request-manager.js";
import { getMember } from "../../shared/support/helpers.js";
import { logger } from "../../shared/core/logger.js";

const requestManager = RequestManager.getInstance();

const TEST_ID = "[JP]-[FEAT-MEMBERS]-[HLTC-003]";
const HTTP_BAD_REQUEST = 400;
const UNAUTHORIZED_BIO = `QA3-T3-unauthorized-${Date.now()}`;
const INVALID_TOKEN_PATTERN = /unauthorized|invalid token/i;

describe(`${TEST_ID} Verificar que actualizar el miembro sin token sea rechazado @priority:high @type:negative`, { tags: ["negative", "regression"] }, () => {
  it("rechaza la actualización sin token y no cambia el perfil", async () => {
    // Precondición: estado actual del perfil
    const before = await getMember();
    logger.info("test:precondition", { test: TEST_ID, memberId: before.id });

    // Acción: PUT sin key ni token
    const res = await requestManager.put(
      endpoints.members.byId(config.idMember),
      { bio: UNAUTHORIZED_BIO },
      { auth: false }
    );
    const text = await res.text();
    logger.info("test:action", { test: TEST_ID, status: res.status, auth: false });

    // Validación independiente: el perfil no cambió
    const after = await getMember();

    // 1. Status code
    expect(res.status).toBe(HTTP_BAD_REQUEST);

    // 2. Body: Trello responde el error en texto plano
    expect(text).toMatch(INVALID_TOKEN_PATTERN);

    // 3. Cuerpo de error no vacío y sin datos del miembro
    expect(text.length).toBeGreaterThan(0);
    expect(text).not.toContain("username");
    expect(text).not.toContain("bio");

    // 4. Integridad de datos
    expect(after.id).toBe(before.id);
    expect(after.bio).toBe(before.bio);
    expect(after.bio).not.toBe(UNAUTHORIZED_BIO);
  });
});
