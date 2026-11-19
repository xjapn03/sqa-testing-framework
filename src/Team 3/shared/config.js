import "dotenv/config";

const DEFAULT_BASE_URL = "https://api.trello.com/1";

export const config = {
  baseUrl: process.env.TRELLO_BASE_URL || DEFAULT_BASE_URL,
  key: process.env.TRELLO_KEY,
  token: process.env.TRELLO_TOKEN,
  idList: process.env.TRELLO_ID_LIST,
};

const required = ["key", "token", "idList"];

for (const name of required) {
  if (!config[name]) {
    throw new Error(
      `La variable ${name} no esta definida en el archivo .env`
    );
  }
}