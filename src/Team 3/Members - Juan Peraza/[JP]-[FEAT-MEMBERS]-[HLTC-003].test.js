import { describe, it, expect } from "vitest";
import { config } from "../shared/config.js";
import { RequestManager } from "../shared/RequestManager.js";
import { getMember } from "../shared/helpers.js";

const requestManager = RequestManager.getInstance();

describe("[JP]-[FEAT-MEMBERS]-[HLTC-003] Verificar que actualizar el miembro sin token sea rechazado @priority:high @type:negative", () => {
  it("rechaza la actualización sin token y no cambia el perfil", async () => {
    // Precondición: estado actual del perfil
    const before = await getMember();

    // Acción: PUT sin key ni token
    const res = await requestManager.put(
      `members/${config.idMember}`,
      { bio: `QA3-T3-unauthorized-${Date.now()}` },
      { auth: false }
    );
    const text = await res.text();

    // Validación independiente: el perfil no cambió
    const after = await getMember();

    // 1. Status code
    expect(res.status).toBe(400);

    // 2. Body: Trello responde el error en texto plano
    expect(text).toContain("invalid token");

    // 3. Cuerpo de error no vacío
    expect(text.length).toBeGreaterThan(0);

    // 4. Integridad de datos
    expect(after.id).toBe(before.id);
    expect(after.bio).toBe(before.bio);
  });
});
