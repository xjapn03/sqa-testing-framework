import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuthClient, mockAnonClient, mockKyCreate, mockLoggerInfo, mockLoggerError } =
  vi.hoisted(() => {
    const authClient = vi.fn();
    const anonClient = vi.fn();
    const kyCreate = vi
      .fn()
      .mockReturnValueOnce(authClient)
      .mockReturnValueOnce(anonClient)
      .mockReturnValue(authClient);

    return {
      mockAuthClient: authClient,
      mockAnonClient: anonClient,
      mockKyCreate: kyCreate,
      mockLoggerInfo: vi.fn(),
      mockLoggerError: vi.fn(),
    };
  });

vi.mock("ky", () => ({
  default: {
    create: mockKyCreate,
  },
}));

vi.mock("../../shared/core/logger.js", () => ({
  logger: {
    info: mockLoggerInfo,
    error: mockLoggerError,
  },
}));

import { RequestManager, requestManager } from "../../shared/api/request-manager.js";

describe(
  "[MT]-[API]-[REQUEST-MANAGER] Verificar métodos HTTP, autenticación y logs de RequestManager @priority:high @type:unit",
  { tags: ["unit"] },
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("debe devolver exactamente la misma instancia en múltiples llamadas a getInstance()", () => {
      const instance1 = RequestManager.getInstance();
      const instance2 = RequestManager.getInstance();

      expect(instance1).toBe(instance2);
      expect(instance1).toBe(requestManager);
    });

    it("debe lanzar un error si se intenta instanciar directamente con new RequestManager()", () => {
      expect(() => new RequestManager()).toThrow(
        "RequestManager es un Singleton. Usa RequestManager.getInstance() en su lugar."
      );
    });

    it("debe ejecutar GET limpiando barras iniciales y enviando query params con auth por defecto", async () => {
      const fakeResponse = { status: 200 };
      mockAuthClient.mockResolvedValueOnce(fakeResponse);

      const res = await requestManager.get("///boards/b1", { fields: "name" });

      expect(res).toBe(fakeResponse);
      expect(mockAuthClient).toHaveBeenCalledWith("boards/b1", {
        method: "get",
        searchParams: { fields: "name" },
        body: undefined,
        headers: undefined,
      });
      expect(mockAnonClient).not.toHaveBeenCalled();
      expect(mockLoggerInfo).toHaveBeenCalledWith(
        "request",
        expect.objectContaining({
          method: "GET",
          path: "boards/b1",
          status: 200,
          auth: true,
        })
      );
    });

    it("debe ejecutar POST, PUT y DELETE con los parámetros correspondientes", async () => {
      mockAuthClient
        .mockResolvedValueOnce({ status: 200 })
        .mockResolvedValueOnce({ status: 200 })
        .mockResolvedValueOnce({ status: 200 });

      await requestManager.post("cards", { name: "Nueva" });
      await requestManager.put("cards/c1", { name: "Editada" });
      await requestManager.delete("cards/c1");

      expect(mockAuthClient).toHaveBeenNthCalledWith(1, "cards", {
        method: "post",
        searchParams: { name: "Nueva" },
        body: undefined,
        headers: undefined,
      });
      expect(mockAuthClient).toHaveBeenNthCalledWith(2, "cards/c1", {
        method: "put",
        searchParams: { name: "Editada" },
        body: undefined,
        headers: undefined,
      });
      expect(mockAuthClient).toHaveBeenNthCalledWith(3, "cards/c1", {
        method: "delete",
        searchParams: {},
        body: undefined,
        headers: undefined,
      });
    });

    it("debe usar el cliente anónimo cuando options.auth es false y soportar formData y headers", async () => {
      const fakeResponse = { status: 401 };
      const formData = { file: "png-bytes" };
      const headers = { "x-custom": "1" };
      mockAnonClient.mockResolvedValueOnce(fakeResponse);

      const res = await requestManager.post(
        "/members/me/boardBackgrounds",
        { filter: "custom" },
        { auth: false, formData, headers }
      );

      expect(res).toBe(fakeResponse);
      expect(mockAnonClient).toHaveBeenCalledWith("members/me/boardBackgrounds", {
        method: "post",
        searchParams: { filter: "custom" },
        body: formData,
        headers,
      });
      expect(mockAuthClient).not.toHaveBeenCalled();
      expect(mockLoggerInfo).toHaveBeenCalledWith(
        "request",
        expect.objectContaining({
          method: "POST",
          path: "members/me/boardBackgrounds",
          status: 401,
          auth: false,
        })
      );
    });

    it("debe registrar request:error y relanzar la excepción si el cliente falla", async () => {
      const networkError = new Error("Network timeout");
      mockAuthClient.mockRejectedValueOnce(networkError);

      await expect(requestManager.get("boards/b1")).rejects.toThrow("Network timeout");

      expect(mockLoggerError).toHaveBeenCalledWith(
        "request:error",
        expect.objectContaining({
          method: "GET",
          path: "boards/b1",
          auth: true,
          message: "Network timeout",
        })
      );
    });
  }
);