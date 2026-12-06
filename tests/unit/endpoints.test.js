import { describe, it, expect } from "vitest";
import { endpoints } from "../../shared/api/endpoints.js";

describe(
  "[MT]-[API]-[ENDPOINTS] Verificar rutas y codificación de segmentos en endpoints @priority:high @type:unit",
  { tags: ["unit"] },
  () => {
    it("debe exponer las rutas raíz de cada recurso", () => {
      expect(endpoints.boards.root).toBe("boards");
      expect(endpoints.lists.root).toBe("lists");
      expect(endpoints.cards.root).toBe("cards");
      expect(endpoints.checklists.root).toBe("checklists");
      expect(endpoints.customFields.root).toBe("customFields");
      expect(endpoints.labels.root).toBe("labels");
    });

    it("debe construir las rutas de boards", () => {
      expect(endpoints.boards.byId("b1")).toBe("boards/b1");
      expect(endpoints.boards.lists("b1")).toBe("boards/b1/lists");
    });

    it("debe construir las rutas de lists", () => {
      expect(endpoints.lists.byId("l1")).toBe("lists/l1");
      expect(endpoints.lists.cards("l1")).toBe("lists/l1/cards");
    });

    it("debe construir todas las rutas de cards y subrecursos", () => {
      expect(endpoints.cards.byId("c1")).toBe("cards/c1");
      expect(endpoints.cards.checkItem("c1", "ci1")).toBe("cards/c1/checkItem/ci1");
      expect(endpoints.cards.label("c1", "lbl1")).toBe("cards/c1/idLabels/lbl1");
      expect(endpoints.cards.idMembers("c1")).toBe("cards/c1/idMembers");
      expect(endpoints.cards.members("c1")).toBe("cards/c1/members");
      expect(endpoints.cards.actions("c1")).toBe("cards/c1/actions");
      expect(endpoints.cards.comments("c1")).toBe("cards/c1/actions/comments");
      expect(endpoints.cards.comment("c1", "act1")).toBe("cards/c1/actions/act1/comments");
    });

    it("debe construir las rutas de checklists, customFields y labels", () => {
      expect(endpoints.checklists.byId("chk1")).toBe("checklists/chk1");
      expect(endpoints.checklists.checkItems("chk1")).toBe("checklists/chk1/checkItems");

      expect(endpoints.customFields.byId("cf1")).toBe("customFields/cf1");

      expect(endpoints.labels.byId("lbl1")).toBe("labels/lbl1");
    });

    it("debe construir todas las rutas de members, stars y backgrounds", () => {
      expect(endpoints.members.byId("me")).toBe("members/me");
      expect(endpoints.members.boards("me")).toBe("members/me/boards");
      expect(endpoints.members.boardStars("me")).toBe("members/me/boardStars");
      expect(endpoints.members.boardStar("me", "s1")).toBe("members/me/boardStars/s1");
      expect(endpoints.members.boardBackgrounds("me")).toBe("members/me/boardBackgrounds");
      expect(endpoints.members.boardBackground("me", "bg1")).toBe(
        "members/me/boardBackgrounds/bg1"
      );
    });

    it("debe codificar caracteres especiales en los segmentos de ruta", () => {
      expect(endpoints.boards.byId("board id/1")).toBe("boards/board%20id%2F1");
      expect(endpoints.cards.comment("card#1", "act&2")).toBe(
        "cards/card%231/actions/act%262/comments"
      );
    });
  }
);