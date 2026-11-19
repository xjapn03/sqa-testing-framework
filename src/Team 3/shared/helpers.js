import { trello } from "./client.js";
import { config } from "./config.js";

export const createCard = async (name = `QA Card ${Date.now()}`) =>
  (await trello.post("cards", { idList: config.idList, name, desc: "Created from Vitest" })).json();

export const deleteCard = (id) => trello.delete(`cards/${id}`);

export const createLabel = async (idBoard, name = `QA Label ${Date.now()}`) =>
  (await trello.post("labels", { idBoard, name, color: "green" })).json();

export const deleteLabel = (id) => trello.delete(`labels/${id}`);

// ====== CUSTOM FIELDS ====== 
export const createBoard = async (name = `QA Board ${Date.now()}`) =>
  (await trello.post("boards", { name, defaultLists: false })).json();

export const deleteBoard = (id) => trello.delete(`boards/${id}`);

export const createCustomField = async (idModel, name = `QA CustomField ${Date.now()}`) =>
  (await trello.post("customFields", {
    name,
    idModel,
    modelType:"board",
    type: "text", 
  })).json;

  export const deleteCustomField = (id) => trello.delete(`customFields/${id}`);

  // ====== LISTS ======
export const createList = async (idBoard, name = `QA List ${Date.now()}`) =>
  (await trello.post("lists", { name, idBoard })).json();

// ====== MEMBERS ======
export const getMember = async (
  id = config.idMember,
  fields = "id,username,fullName,bio,url,avatarUrl"
) => (await trello.get(`members/${id}`, { fields })).json();

export const listMemberBoards = async (fields = "id,name,closed,url") =>
  (await trello.get(`members/${config.idMember}/boards`, { fields, filter: "open" })).json();

export const createBoardStar = async (idBoard, pos = "top") =>
  (await trello.post(`members/${config.idMember}/boardStars`, { idBoard, pos })).json();

export const deleteBoardStar = (id) =>
  trello.delete(`members/${config.idMember}/boardStars/${id}`);

export const listBoardBackgrounds = async () =>
  (await trello.get(`members/${config.idMember}/boardBackgrounds`)).json();

export const createBoardBackground = async (formData) =>
  (await trello.post(`members/${config.idMember}/boardBackgrounds`, null, { formData })).json();

export const deleteBoardBackground = (id) =>
  trello.delete(`members/${config.idMember}/boardBackgrounds/${id}`);