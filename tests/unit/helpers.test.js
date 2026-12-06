import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockRequestManager } = vi.hoisted(() => ({
  mockRequestManager: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("../../shared/api/request-manager.js", () => ({
  RequestManager: {
    getInstance: vi.fn(() => mockRequestManager),
  },
}));

vi.mock("../../shared/api/endpoints.js", () => ({
  endpoints: {
    cards: {
      root: "/1/cards",
      byId: vi.fn((id) => `/1/cards/${id}`),
    },
    labels: {
      root: "/1/labels",
      byId: vi.fn((id) => `/1/labels/${id}`),
    },
    boards: {
      root: "/1/boards",
      byId: vi.fn((id) => `/1/boards/${id}`),
    },
    customFields: {
      root: "/1/customFields",
      byId: vi.fn((id) => `/1/customFields/${id}`),
    },
    lists: {
      root: "/1/lists",
    },
    members: {
      byId: vi.fn((id) => `/1/members/${id}`),
      boards: vi.fn((id) => `/1/members/${id}/boards`),
      boardStars: vi.fn((id) => `/1/members/${id}/boardStars`),
      boardStar: vi.fn((memberId, starId) => `/1/members/${memberId}/boardStars/${starId}`),
      boardBackgrounds: vi.fn((id) => `/1/members/${id}/boardBackgrounds`),
      boardBackground: vi.fn((memberId, bgId) => `/1/members/${memberId}/boardBackgrounds/${bgId}`),
    },
  },
}));

vi.mock("../../shared/core/config.js", () => ({
  config: {
    idMember: "member-123",
  },
}));

import {
  createCard,
  deleteCard,
  createLabel,
  deleteLabel,
  createBoard,
  deleteBoard,
  createCustomField,
  deleteCustomField,
  createList,
  getMember,
  listMemberBoards,
  createBoardStar,
  deleteBoardStar,
  listBoardBackgrounds,
  createBoardBackground,
  deleteBoardBackground,
  createTempListContext,
  cleanupBoard,
  createCardInList,
} from "../../shared/support/helpers.js";
import { endpoints } from "../../shared/api/endpoints.js";

const mockJsonResponse = (payload) => ({
  json: vi.fn().mockResolvedValue(payload),
});

describe(
  "[MT]-[HELPERS]-[UNIT] Verificar helpers de datos y API de Trello @priority:high @type:unit",
  { tags: ["unit"] },
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-03T15:00:00.000Z"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    describe("Cards", () => {
      it("debe crear una tarjeta con idList provisto sin crear contexto temporal", async () => {
        const expectedCard = { id: "card-1", name: "Mi tarjeta" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(expectedCard));

        const result = await createCard("Mi tarjeta", "list-10");

        expect(mockRequestManager.post).toHaveBeenCalledTimes(1);
        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/cards", {
          idList: "list-10",
          name: "Mi tarjeta",
          desc: "Created from Vitest",
        });
        expect(result).toEqual(expectedCard);
        expect(result._tempBoardId).toBeUndefined();
      });

      it("debe crear board y list temporales cuando no se pasa idList y adjuntar _tempBoardId", async () => {
        const expectedName = `QA Card ${Date.now()}`;
        mockRequestManager.post
          .mockResolvedValueOnce(mockJsonResponse({ id: "temp-board-1" }))
          .mockResolvedValueOnce(mockJsonResponse({ id: "temp-list-1" }))
          .mockResolvedValueOnce(mockJsonResponse({ id: "card-2", name: expectedName }));

        const result = await createCard();

        expect(mockRequestManager.post).toHaveBeenNthCalledWith(1, "/1/boards", {
          name: `QA Board ${Date.now()}`,
          defaultLists: false,
        });
        expect(mockRequestManager.post).toHaveBeenNthCalledWith(2, "/1/lists", {
          name: `QA List ${Date.now()}`,
          idBoard: "temp-board-1",
        });
        expect(mockRequestManager.post).toHaveBeenNthCalledWith(3, "/1/cards", {
          idList: "temp-list-1",
          name: expectedName,
          desc: "Created from Vitest",
        });
        expect(result).toEqual({
          id: "card-2",
          name: expectedName,
          _tempBoardId: "temp-board-1",
        });
      });

      it("debe crear una tarjeta en una lista específica con nombre y descripción personalizados", async () => {
        const expectedCard = { id: "card-3", name: "Custom", desc: "Custom desc" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(expectedCard));

        const result = await createCardInList("list-99", "Custom", "Custom desc");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/cards", {
          idList: "list-99",
          name: "Custom",
          desc: "Custom desc",
        });
        expect(result).toEqual(expectedCard);
      });

      it("debe eliminar una tarjeta por id", async () => {
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        await deleteCard("card-1");

        expect(endpoints.cards.byId).toHaveBeenCalledWith("card-1");
        expect(mockRequestManager.delete).toHaveBeenCalledWith("/1/cards/card-1");
      });
    });

    describe("Labels, Boards, CustomFields y Lists", () => {
      it("debe crear y eliminar una etiqueta", async () => {
        const created = { id: "lbl-1", name: "Urgente", color: "green" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(created));
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        const label = await createLabel("board-1", "Urgente");
        await deleteLabel("lbl-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/labels", {
          idBoard: "board-1",
          name: "Urgente",
          color: "green",
        });
        expect(label).toEqual(created);
        expect(mockRequestManager.delete).toHaveBeenCalledWith("/1/labels/lbl-1");
      });

      it("debe crear y eliminar un tablero con defaultLists en false", async () => {
        const board = { id: "board-1", name: "Tablero QA" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(board));
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        const created = await createBoard("Tablero QA");
        await cleanupBoard("board-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/boards", {
          name: "Tablero QA",
          defaultLists: false,
        });
        expect(created).toEqual(board);
        expect(mockRequestManager.delete).toHaveBeenCalledWith("/1/boards/board-1");
      });

      it("debe eliminar un tablero directamente con deleteBoard", async () => {
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        await deleteBoard("board-77");

        expect(mockRequestManager.delete).toHaveBeenCalledWith("/1/boards/board-77");
      });

      it("debe crear y eliminar un custom field de tipo text en modelo board", async () => {
        const field = { id: "cf-1", name: "Prioridad" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(field));
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        const created = await createCustomField("board-1", "Prioridad");
        await deleteCustomField("cf-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/customFields", {
          name: "Prioridad",
          idModel: "board-1",
          modelType: "board",
          type: "text",
        });
        expect(created).toEqual(field);
        expect(mockRequestManager.delete).toHaveBeenCalledWith("/1/customFields/cf-1");
      });

      it("debe crear una lista y construir contexto temporal de board y list", async () => {
        mockRequestManager.post
          .mockResolvedValueOnce(mockJsonResponse({ id: "b-1", name: "B" }))
          .mockResolvedValueOnce(mockJsonResponse({ id: "l-1", name: "L" }));

        const ctx = await createTempListContext("B", "L");

        expect(ctx).toEqual({
          board: { id: "b-1", name: "B" },
          list: { id: "l-1", name: "L" },
        });
      });

      it("debe crear una lista con nombre por defecto", async () => {
        const expectedName = `QA List ${Date.now()}`;
        const list = { id: "l-default", name: expectedName };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(list));

        const res = await createList("board-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/lists", {
          name: expectedName,
          idBoard: "board-1",
        });
        expect(res).toEqual(list);
      });
    });

    describe("Members, Stars y Backgrounds", () => {
      it("debe obtener datos del miembro usando config.idMember y fields por defecto", async () => {
        const member = { id: "member-123", username: "qauser" };
        mockRequestManager.get.mockResolvedValueOnce(mockJsonResponse(member));

        const result = await getMember();

        expect(endpoints.members.byId).toHaveBeenCalledWith("member-123");
        expect(mockRequestManager.get).toHaveBeenCalledWith("/1/members/member-123", {
          fields: "id,username,fullName,bio,url,avatarUrl",
        });
        expect(result).toEqual(member);
      });

      it("debe listar tableros abiertos del miembro con filter open", async () => {
        const boards = [{ id: "b-1", closed: false }];
        mockRequestManager.get.mockResolvedValueOnce(mockJsonResponse(boards));

        const result = await listMemberBoards("id,name");

        expect(mockRequestManager.get).toHaveBeenCalledWith("/1/members/member-123/boards", {
          fields: "id,name",
          filter: "open",
        });
        expect(result).toEqual(boards);
      });

      it("debe crear y eliminar un board star", async () => {
        const star = { id: "star-1", idBoard: "board-1", pos: "top" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(star));
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        const created = await createBoardStar("board-1");
        await deleteBoardStar("star-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith("/1/members/member-123/boardStars", {
          idBoard: "board-1",
          pos: "top",
        });
        expect(created).toEqual(star);
        expect(mockRequestManager.delete).toHaveBeenCalledWith(
          "/1/members/member-123/boardStars/star-1"
        );
      });

      it("debe listar fondos pasando filter solo cuando está definido", async () => {
        mockRequestManager.get
          .mockResolvedValueOnce(mockJsonResponse([]))
          .mockResolvedValueOnce(mockJsonResponse([]));

        await listBoardBackgrounds();
        await listBoardBackgrounds("default");

        expect(mockRequestManager.get).toHaveBeenNthCalledWith(
          1,
          "/1/members/member-123/boardBackgrounds",
          {}
        );
        expect(mockRequestManager.get).toHaveBeenNthCalledWith(
          2,
          "/1/members/member-123/boardBackgrounds",
          { filter: "default" }
        );
      });

      it("debe crear y eliminar un board background", async () => {
        const formData = { file: "fake-image" };
        const bg = { id: "bg-1" };
        mockRequestManager.post.mockResolvedValueOnce(mockJsonResponse(bg));
        mockRequestManager.delete.mockResolvedValueOnce({ ok: true });

        const created = await createBoardBackground(formData);
        await deleteBoardBackground("bg-1");

        expect(mockRequestManager.post).toHaveBeenCalledWith(
          "/1/members/member-123/boardBackgrounds",
          {},
          { formData }
        );
        expect(created).toEqual(bg);
        expect(mockRequestManager.delete).toHaveBeenCalledWith(
          "/1/members/member-123/boardBackgrounds/bg-1"
        );
      });
    });
  }
);