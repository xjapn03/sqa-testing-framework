import ky from "ky";
import { config } from "./config.js";

// throwHttpErrors: false -> los 4xx/5xx se devuelven como respuesta
// y se pueden validar en los tests negativos.
const request = (method, path, params = {}) =>
  ky(`${config.baseUrl}/${path}`, {
    method,
    searchParams: { ...params, key: config.key, token: config.token },
    throwHttpErrors: false,
  });

export const trello = {
  get: (path, params) => request("get", path, params),
  post: (path, params) => request("post", path, params),
  put: (path, params) => request("put", path, params),
  delete: (path, params) => request("delete", path, params),
};