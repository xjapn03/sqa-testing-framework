import "dotenv/config";
import {
  TRELLO_API_BASE_URL,
  DEFAULT_LOG_LEVEL,
  DEFAULT_LOG_FILE,
} from "./constants.js";

const DEFAULT_MEMBER_ID = "me";

export const config = {
  baseUrl: process.env.TRELLO_BASE_URL || TRELLO_API_BASE_URL,
  key: process.env.TRELLO_KEY,
  token: process.env.TRELLO_TOKEN,
  idMember: process.env.TRELLO_ID_MEMBER || DEFAULT_MEMBER_ID,
  logLevel: process.env.LOG_LEVEL || DEFAULT_LOG_LEVEL,
  logFile: process.env.LOG_FILE || DEFAULT_LOG_FILE,
};

const required = ["key", "token"];

for (const name of required) {
  if (!config[name]) {
    throw new Error(
      `La variable ${name} no esta definida en el archivo .env`
    );
  }
}
