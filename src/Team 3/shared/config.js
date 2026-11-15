import "dotenv/config";

export const config = {
  baseUrl: "https://api.trello.com/1",
  key: process.env.TRELLO_KEY,
  token: process.env.TRELLO_TOKEN,
  idList: process.env.TRELLO_ID_LIST,
};

for (const [name, value] of Object.entries(config)) {
  if (!value) throw new Error(`Falta la variable de entorno para "${name}". Revisá el archivo .env`);
}