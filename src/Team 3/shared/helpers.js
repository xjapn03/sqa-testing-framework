import { RequestManager } from "./RequestManager.js";
import { config } from "./config.js";

const requestManager = RequestManager.getInstance();

export const createCard = async (name = `QA Card ${Date.now()}`) =>
  (
    await requestManager.post("cards", {
      idList: config.idList,
      name,
      desc: "Created from Vitest",
    })
  ).json();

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