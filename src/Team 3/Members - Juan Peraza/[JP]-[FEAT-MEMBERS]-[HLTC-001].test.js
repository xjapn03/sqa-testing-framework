import { describe, it, expect } from "vitest";
import { config } from "../shared/config.js";
import { RequestManager } from "../shared/RequestManager.js";
import { memberSchema } from "../shared/schemas.js";

const requestManager = RequestManager.getInstance();
const fields = "id,username,fullName,bio,url,avatarUrl";

describe("[JP]-[FEAT-MEMBERS]-[HLTC-001] Verificar la consulta del perfil del miembro @priority:high @type:smoke", () => {
  it("devuelve el perfil con los campos solicitados", async () => {
    const res = await requestManager.get(`members/${config.idMember}`, { fields });
    const body = await res.json();
    const byIdRes = await requestManager.get(`members/${body.id}`, { fields });
    const byId = await byIdRes.json();

    // 1. Status code
    expect(res.status).toBe(200);

    // 2. Body
    expect(body.username).toBeTruthy();
    expect(body.fullName).toBeTruthy();

    // 3. Schema
    expect(memberSchema.safeParse(body).success).toBe(true);

    // 4. Integridad de datos
    expect(byIdRes.status).toBe(200);
    expect(byId.id).toBe(body.id);
    expect(byId.username).toBe(body.username);
  });
});
