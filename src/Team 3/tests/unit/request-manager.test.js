import { describe, it, expect } from "vitest";
import { RequestManager } from "../../shared/api/request-manager.js";

describe("[MT]-[INFRA]-[SINGLETON] Verificar comportamiento Singleton de RequestManager @priority:high @type:unit", { tags: ["unit"] }, () => {
  it("debe devolver exactamente la misma instancia en múltiples llamadas a getInstance()", () => {
    const instance1 = RequestManager.getInstance();
    const instance2 = RequestManager.getInstance();

    expect(instance1).toBe(instance2);
  });

  it("debe lanzar un error si se intenta instanciar directamente con new RequestManager()", () => {
    // Aseguramos que ya existe una instancia inicializada
    RequestManager.getInstance();

    expect(() => new RequestManager()).toThrow(
      "RequestManager es un Singleton. Usa RequestManager.getInstance() en su lugar."
    );
  });
});