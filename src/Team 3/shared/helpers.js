import { trello } from "./client.js";
import { config } from "./config.js";

export const createCard = async (name = `QA Card ${Date.now()}`) =>
  (await trello.post("cards", { idList: config.idList, name, desc: "Created from Vitest" })).json();

export const deleteCard = (id) => trello.delete(`cards/${id}`);

export const createLabel = async (idBoard, name = `QA Label ${Date.now()}`) =>
  (await trello.post("labels", { idBoard, name, color: "green" })).json();

export const deleteLabel = (id) => trello.delete(`labels/${id}`);