import path from "node:path";
import { readJson, writeJsonAtomic } from "./atomic-json.mjs";
import { HttpError } from "./http.mjs";

export function serviceDisabledError() {
  const error = new HttpError(503, "管理员已关闭玩家服务，请等待重新开启", "SERVICE_DISABLED");
  error.retryAfter = 60;
  return error;
}

export class ServiceControl {
  #file;
  #state;
  #active = 0;
  #idle = new Set();
  #queue = Promise.resolve();

  static async open(dataDir) {
    const file = path.join(dataDir, "service-state.json");
    const state = await readJson(file, { enabled: true, revision: 0, updatedAt: 0 });
    if (typeof state?.enabled !== "boolean" || !Number.isSafeInteger(state.revision) || state.revision < 0 || !Number.isSafeInteger(state.updatedAt) || state.updatedAt < 0) {
      throw new Error("Invalid service-state.json");
    }
    return new ServiceControl(file, state);
  }

  constructor(file, state) { this.#file = file; this.#state = state; }
  current() { return { ...this.#state }; }
  isEnabled() { return this.#state.enabled; }

  async runPlayer(operation) {
    if (!this.isEnabled()) throw serviceDisabledError();
    this.#active++;
    try { return await operation(); }
    finally {
      if (--this.#active === 0) {
        for (const resolve of this.#idle) resolve();
        this.#idle.clear();
      }
    }
  }

  setEnabled(enabled, expectedRevision) {
    if (typeof enabled !== "boolean") return Promise.reject(new HttpError(400, "服务状态必须为布尔值", "INVALID_BODY"));
    if (expectedRevision === undefined) return Promise.reject(new HttpError(428, "请刷新服务状态后再保存", "REVISION_REQUIRED"));
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) return Promise.reject(new HttpError(400, "服务版本无效", "INVALID_REVISION"));
    const operation = this.#queue.then(async () => {
      if (expectedRevision !== this.#state.revision) throw new HttpError(409, "服务状态已被其他管理员修改，请刷新后重试", "SERVICE_CONFLICT");
      if (enabled === this.isEnabled()) return this.current();
      const next = { enabled, revision: this.#state.revision + 1, updatedAt: Date.now() };
      // Persist first: a failed write leaves the running state unchanged.
      await writeJsonAtomic(this.#file, next);
      this.#state = next;
      // New requests are blocked; accepted saves finish before shutdown is acknowledged.
      if (!enabled && this.#active) await new Promise(resolve => this.#idle.add(resolve));
      return this.current();
    });
    this.#queue = operation.catch(() => {});
    return operation;
  }
}
