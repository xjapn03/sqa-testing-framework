import { describe, expect, it } from "vitest";
import {
  boardBackgroundSchema,
  boardSchema,
  boardStarSchema,
  cardChecklistsSchema,
  cardSchema,
  checkItemSchema,
  checklistSchema,
  customFieldSchema,
  labelSchema,
  listSchema,
  memberSchema,
} from "../../shared/core/schemas.js";

const validLabel = { id: "l1", idBoard: "b1", name: "QA", color: "green" };
const validCard = {
  id: "c1",
  name: "Card",
  desc: "Desc",
  idList: "l1",
  idBoard: "b1",
  closed: false,
  idLabels: ["l1"],
  labels: [validLabel],
  url: "https://trello.com/c/c1",
  shortUrl: "https://trello.com/c/c1",
};
const validList = { id: "l1", name: "List", closed: false, idBoard: "b1", pos: 1 };
const validCheckItem = {
  id: "i1",
  idChecklist: "cl1",
  name: "Item",
  pos: 1,
  state: "incomplete",
};
const validChecklist = {
  id: "cl1",
  name: "Checklist",
  idBoard: "b1",
  idCard: "c1",
  pos: 1,
  checkItems: [validCheckItem],
};
const validBoard = {
  id: "b1",
  name: "Board",
  closed: false,
  url: "https://trello.com/b/b1",
};
const validMember = { id: "m1", username: "qa3" };

describe("schemas", { tags: ["unit"] }, () => {
  it("acepta entidades validas", () => {
    expect(labelSchema.safeParse(validLabel).success).toBe(true);
    expect(cardSchema.safeParse(validCard).success).toBe(true);
    expect(listSchema.safeParse(validList).success).toBe(true);
    expect(checkItemSchema.safeParse(validCheckItem).success).toBe(true);
    expect(checklistSchema.safeParse(validChecklist).success).toBe(true);
    expect(cardChecklistsSchema.safeParse({ id: "c1", idChecklists: ["cl1"] }).success).toBe(true);
    expect(
      customFieldSchema.safeParse({
        id: "cf1",
        idModel: "b1",
        modelType: "board",
        name: "Field",
        type: "text",
      }).success
    ).toBe(true);
    expect(boardSchema.safeParse(validBoard).success).toBe(true);
    expect(boardStarSchema.safeParse({ id: "s1", idBoard: "b1", pos: 1 }).success).toBe(true);
    expect(memberSchema.safeParse(validMember).success).toBe(true);
    expect(
      boardBackgroundSchema.safeParse({
        id: "bg1",
        brightness: "dark",
        type: "custom",
        fullSizeUrl: "https://trello.com/bg1",
      }).success
    ).toBe(true);
  });

  it("rechaza entidades invalidas", () => {
    expect(labelSchema.safeParse({ id: "l1" }).success).toBe(false);
    expect(cardSchema.safeParse({ ...validCard, closed: "false" }).success).toBe(false);
    expect(listSchema.safeParse({ ...validList, pos: "1" }).success).toBe(false);
    expect(checkItemSchema.safeParse({ ...validCheckItem, state: "unknown" }).success).toBe(false);
    expect(checklistSchema.safeParse({ ...validChecklist, checkItems: {} }).success).toBe(false);
    expect(boardSchema.safeParse({ ...validBoard, url: "not-a-url" }).success).toBe(false);
    expect(memberSchema.safeParse({ id: "m1" }).success).toBe(false);
    expect(
      boardBackgroundSchema.safeParse({
        id: "bg1",
        brightness: "dark",
        type: "custom",
        fullSizeUrl: "not-a-url",
      }).success
    ).toBe(false);
  });
});
