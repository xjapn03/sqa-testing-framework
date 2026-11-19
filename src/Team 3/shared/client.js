import ky from "ky";
import { config } from "./config.js";

// throwHttpErrors: false -> los 4xx/5xx se devuelven como respuesta
// y se pueden validar en los tests negativos.
const request = (
  method,
  path,
  { query = {}, formData, headers, auth = true } = {}
) => {
  const searchParams = auth
    ? { ...query, key: config.key, token: config.token }
    : { ...query };

  return ky(`${config.baseUrl}/${path}`, {
    method,
    searchParams,
    body: formData,
    headers,
    throwHttpErrors: false,
  });
};

export const trello = {
  get: (path, params, options) =>
    request("get", path, { query: params, ...options }),
  post: (path, params, options) =>
    request("post", path, { query: params, ...options }),
  put: (path, params, options) =>
    request("put", path, { query: params, ...options }),
  delete: (path, params, options) =>
    request("delete", path, { query: params, ...options }),
};