import { RequestManager } from "./RequestManager.js";
import { config } from "./config.js";

const requestManager = RequestManager.getInstance();

export const createCard = async (
  name = `QA Card ${Date.now()}`,
  idList
) => {
  let targetListId = idList;
  let tempBoardId = null;

  if (!targetListId) {
    const { board, list } = await createTempListContext();
    targetListId = list.id;
    tempBoardId = board.id;
  }

  const card = await (
    await requestManager.post("cards", {
      idList: targetListId,
      name,
      desc: "Created from Vitest",
    })
  ).json();

  return tempBoardId ? { ...card, _tempBoardId: tempBoardId } : card;
};

export const deleteCard = (id) => requestManager.delete(`cards/${id}`);

export const createLabel = async (idBoard, name = `QA Label ${Date.now()}`) =>
  (await requestManager.post("labels", { idBoard, name, color: "green" })).json();

export const deleteLabel = (id) => requestManager.delete(`labels/${id}`);

// ====== CUSTOM FIELDS ======
export const createBoard = async (name = `QA Board ${Date.now()}`) =>
  (await requestManager.post("boards", { name, defaultLists: false })).json();

export const deleteBoard = (id) => requestManager.delete(`boards/${id}`);

export const createCustomField = async (idModel, name = `QA CustomField ${Date.now()}`) =>
  (
    await requestManager.post("customFields", {
      name,
      idModel,
      modelType: "board",
      type: "text",
    })
  ).json();

export const deleteCustomField = (id) => requestManager.delete(`customFields/${id}`);

// ====== LISTS ======
export const createList = async (idBoard, name = `QA List ${Date.now()}`) =>
  (await requestManager.post("lists", { name, idBoard })).json();

// ====== MEMBERS ======
export const getMember = async (
  id = config.idMember,
  fields = "id,username,fullName,bio,url,avatarUrl"
) => (await requestManager.get(`members/${id}`, { fields })).json();

export const listMemberBoards = async (fields = "id,name,closed,url") =>
  (
    await requestManager.get(`members/${config.idMember}/boards`, {
      fields,
      filter: "open",
    })
  ).json();

export const createBoardStar = async (idBoard, pos = "top") =>
  (
    await requestManager.post(`members/${config.idMember}/boardStars`, {
      idBoard,
      pos,
    })
  ).json();

export const deleteBoardStar = (id) =>
  requestManager.delete(`members/${config.idMember}/boardStars/${id}`);

export const listBoardBackgrounds = async (filter) =>
  (
    await requestManager.get(
      `members/${config.idMember}/boardBackgrounds`,
      filter ? { filter } : {}
    )
  ).json();

export const createBoardBackground = async (formData) =>
  (
    await requestManager.post(
      `members/${config.idMember}/boardBackgrounds`,
      {},
      { formData }
    )
  ).json();

export const deleteBoardBackground = (id) =>
  requestManager.delete(`members/${config.idMember}/boardBackgrounds/${id}`);

export const createTempListContext = async (
  boardName = `QA Board ${Date.now()}`,
  listName = `QA List ${Date.now()}`
) => {
  const board = await createBoard(boardName);
  const list = await createList(board.id, listName);
  return { board, list };
};

export const cleanupBoard = (boardId) => deleteBoard(boardId);

export const createCardInList = async(
  idList,
  name = `QA Card ${Date.now()}`,
  desc = `Created from vitest`
) =>
(
  await requestManager.post("cards", {
    idList,
    name,
    desc
  })
).json();