import ky from "ky";
import { config } from "./config.js";

export class RequestManager {
  static #instance = null;
  #client;

  constructor() {
    if (RequestManager.#instance) {
      throw new Error(
        "RequestManager es un Singleton. Usa RequestManager.getInstance() en su lugar."
      );
    }

    // Instancia unica de Ky preconfigurada con baseUrl, credenciales y throwHttpErrors: false
    this.#client = ky.create({
      prefix: config.baseUrl,
      searchParams: {
        key: config.key,
        token: config.token,
      },
      throwHttpErrors: false,
    });

    RequestManager.#instance = this;
  }

  static getInstance() {
    if (!RequestManager.#instance) {
      RequestManager.#instance = new RequestManager();
    }
    return RequestManager.#instance;
  }

  #send(method, path, params = {}) {
    // Ky con prefixUrl requiere que el path no empiece con '/'
    const cleanPath = path.replace(/^\/+/, "");

    return this.#client(cleanPath, {
      method,
      searchParams: params,
    });
  }

  get(path, params) {
    return this.#send("get", path, params);
  }

  post(path, params) {
    return this.#send("post", path, params);
  }

  put(path, params) {
    return this.#send("put", path, params);
  }

  delete(path, params) {
    return this.#send("delete", path, params);
  }
}

export const requestManager = RequestManager.getInstance();