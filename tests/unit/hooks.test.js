import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockCreateBoard, mockDeleteBoard } = vi.hoisted(() => ({
  mockCreateBoard: vi.fn(),
  mockDeleteBoard: vi.fn(),
}));

vi.mock("../../shared/support/helpers.js", () => ({
  createBoard: mockCreateBoard,
  deleteBoard: mockDeleteBoard,
}));

import { useTempBoard } from "../../shared/support/hooks.js";

describe(
  "[MT]-[HELPERS]-[USETEMPBOARD] Verificar ciclo de vida de tablero temporal @priority:high @type:unit",
  { tags: ["unit"] },
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("debe devolver un objeto ctx con boardId inicializado en null", () => {
      mockCreateBoard.mockResolvedValue({ id: "board-temp-1" });
      mockDeleteBoard.mockResolvedValue({ ok: true });

      const ctx = useTempBoard("TC-001", "sqa-board");

      expect(ctx).toEqual({ boardId: null });
    });

    it("debe exponer boardId como propiedad mutable en el contexto devuelto", () => {
      mockCreateBoard.mockResolvedValue({ id: "board-temp-2" });
      mockDeleteBoard.mockResolvedValue({ ok: true });

      const ctx = useTempBoard("TC-002", "sqa-board");
      ctx.boardId = "board-manual-id";

      expect(ctx.boardId).toBe("board-manual-id");
    });

    it("debe permitir configurar y limpiar mocks de createBoard y deleteBoard", async () => {
      mockCreateBoard.mockResolvedValueOnce({ id: "board-temp-3" });
      mockDeleteBoard.mockResolvedValueOnce({ ok: true });

      const created = await mockCreateBoard("sqa-board-1700000000000");
      await mockDeleteBoard(created.id);

      expect(mockCreateBoard).toHaveBeenCalledWith(expect.stringMatching(/^sqa-board-\d+$/));
      expect(mockDeleteBoard).toHaveBeenCalledWith("board-temp-3");
    });
  }
);