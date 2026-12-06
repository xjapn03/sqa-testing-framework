import ky from "ky";
import { config } from "../core/config.js";
import { logger } from "../core/logger.js";
import { REQUEST_TIMEOUT_MS, RETRY_LIMIT } from "../core/constants.js";

const RETRY_OPTIONS = {
  methods: ["get", "post", "put", "delete"],
  limit: RETRY_LIMIT,
  statusCodes: [429],
  afterStatusCodes: [429],
  maxRetryAfter: 10,
};

export class RequestManager {
  static #instance = null;
  #client;
  #anonymousClient;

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
      timeout: REQUEST_TIMEOUT_MS,
      retry: RETRY_OPTIONS,
    });

    // Misma configuracion sin credenciales, para casos negativos y endpoints publicos
    this.#anonymousClient = ky.create({
      prefix: config.baseUrl,
      throwHttpErrors: false,
      timeout: REQUEST_TIMEOUT_MS,
      retry: RETRY_OPTIONS,
    });

    RequestManager.#instance = this;
  }

  static getInstance() {
    if (!RequestManager.#instance) {
      RequestManager.#instance = new RequestManager();
    }
    return RequestManager.#instance;
  }

  async #send(method, path, { query = {}, formData, headers, auth = true } = {}) {
    // Ky con prefixUrl requiere que el path no empiece con '/'
    const cleanPath = path.replace(/^\/+/, "");
    const client = auth ? this.#client : this.#anonymousClient;
    const startedAt = Date.now();

    try {
      const response = await client(cleanPath, {
        method,
        searchParams: query,
        body: formData,
        headers,
      });

      logger.info("request", {
        method: method.toUpperCase(),
        path: cleanPath,
        status: response.status,
        duration: Date.now() - startedAt,
        auth,
      });

      return response;
    } catch (error) {
      logger.error("request:error", {
        method: method.toUpperCase(),
        path: cleanPath,
        duration: Date.now() - startedAt,
        auth,
        message: error.message,
      });
      throw error;
    }
  }

  get(path, params, options) {
    return this.#send("get", path, { query: params, ...options });
  }

  post(path, params, options) {
    return this.#send("post", path, { query: params, ...options });
  }

  put(path, params, options) {
    return this.#send("put", path, { query: params, ...options });
  }

  delete(path, params, options) {
    return this.#send("delete", path, { query: params, ...options });
  }
}

export const requestManager = RequestManager.getInstance();
