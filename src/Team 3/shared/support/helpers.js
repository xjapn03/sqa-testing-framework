import { RequestManager } from "../api/request-manager.js";
import { endpoints } from "../api/endpoints.js";
import { config } from "../core/config.js";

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
    await requestManager.post(endpoints.cards.root, {
      idList: targetListId,
      name,
      desc: "Created from Vitest",
    })
  ).json();

  return tempBoardId ? { ...card, _tempBoardId: tempBoardId } : card;
};

export const deleteCard = (id) => requestManager.delete(endpoints.cards.byId(id));

export const createLabel = async (idBoard, name = `QA Label ${Date.now()}`) =>
  (await requestManager.post(endpoints.labels.root, { idBoard, name, color: "green" })).json();

export const deleteLabel = (id) => requestManager.delete(endpoints.labels.byId(id));

// ====== CUSTOM FIELDS ======
export const createBoard = async (name = `QA Board ${Date.now()}`) =>
  (await requestManager.post(endpoints.boards.root, { name, defaultLists: false })).json();

export const deleteBoard = (id) => requestManager.delete(endpoints.boards.byId(id));

export const createCustomField = async (idModel, name = `QA CustomField ${Date.now()}`) =>
  (
    await requestManager.post(endpoints.customFields.root, {
      name,
      idModel,
      modelType: "board",
      type: "text",
    })
  ).json();

export const deleteCustomField = (id) =>
  requestManager.delete(endpoints.customFields.byId(id));

// ====== LISTS ======
export const createList = async (idBoard, name = `QA List ${Date.now()}`) =>
  (await requestManager.post(endpoints.lists.root, { name, idBoard })).json();

// ====== MEMBERS ======
export const getMember = async (
  id = config.idMember,
  fields = "id,username,fullName,bio,url,avatarUrl"
) => (await requestManager.get(endpoints.members.byId(id), { fields })).json();

export const listMemberBoards = async (fields = "id,name,closed,url") =>
  (
    await requestManager.get(endpoints.members.boards(config.idMember), {
      fields,
      filter: "open",
    })
  ).json();

export const createBoardStar = async (idBoard, pos = "top") =>
  (
    await requestManager.post(endpoints.members.boardStars(config.idMember), {
      idBoard,
      pos,
    })
  ).json();

export const deleteBoardStar = (id) =>
  requestManager.delete(endpoints.members.boardStar(config.idMember, id));

export const listBoardBackgrounds = async (filter) =>
  (
    await requestManager.get(
      endpoints.members.boardBackgrounds(config.idMember),
      filter ? { filter } : {}
    )
  ).json();

export const createBoardBackground = async (formData) =>
  (
    await requestManager.post(
      endpoints.members.boardBackgrounds(config.idMember),
      {},
      { formData }
    )
  ).json();

export const deleteBoardBackground = (id) =>
  requestManager.delete(endpoints.members.boardBackground(config.idMember, id));

export const createTempListContext = async (
  boardName = `QA Board ${Date.now()}`,
  listName = `QA List ${Date.now()}`
) => {
  const board = await createBoard(boardName);
  const list = await createList(board.id, listName);
  return { board, list };
};

export const cleanupBoard = (boardId) => deleteBoard(boardId);

export const createCardInList = async (
  idList,
  name = `QA Card ${Date.now()}`,
  desc = `Created from vitest`
) =>
  (
    await requestManager.post(endpoints.cards.root, {
      idList,
      name,
      desc,
    })
  ).json();
