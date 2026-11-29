const segment = (value) => encodeURIComponent(String(value));

export const endpoints = {
  boards: {
    root: "boards",
    byId: (id) => `boards/${segment(id)}`,
    lists: (id) => `boards/${segment(id)}/lists`,
  },
  lists: {
    root: "lists",
    byId: (id) => `lists/${segment(id)}`,
    cards: (id) => `lists/${segment(id)}/cards`,
  },
  cards: {
    root: "cards",
    byId: (id) => `cards/${segment(id)}`,
    checkItem: (cardId, checkItemId) =>
      `cards/${segment(cardId)}/checkItem/${segment(checkItemId)}`,
    label: (cardId, labelId) =>
      `cards/${segment(cardId)}/idLabels/${segment(labelId)}`,
    idMembers: (cardId) => `cards/${segment(cardId)}/idMembers`,
    members: (cardId) => `cards/${segment(cardId)}/members`,
    actions: (cardId) => `cards/${segment(cardId)}/actions`,
    comments: (cardId) => `cards/${segment(cardId)}/actions/comments`,
    comment: (cardId, actionId) =>
      `cards/${segment(cardId)}/actions/${segment(actionId)}/comments`,
  },
  checklists: {
    root: "checklists",
    byId: (id) => `checklists/${segment(id)}`,
    checkItems: (id) => `checklists/${segment(id)}/checkItems`,
  },
  customFields: {
    root: "customFields",
    byId: (id) => `customFields/${segment(id)}`,
  },
  labels: {
    root: "labels",
    byId: (id) => `labels/${segment(id)}`,
  },
  members: {
    byId: (id) => `members/${segment(id)}`,
    boards: (id) => `members/${segment(id)}/boards`,
    boardStars: (id) => `members/${segment(id)}/boardStars`,
    boardStar: (id, starId) =>
      `members/${segment(id)}/boardStars/${segment(starId)}`,
    boardBackgrounds: (id) => `members/${segment(id)}/boardBackgrounds`,
    boardBackground: (id, backgroundId) =>
      `members/${segment(id)}/boardBackgrounds/${segment(backgroundId)}`,
  },
};