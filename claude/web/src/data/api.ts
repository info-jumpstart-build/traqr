// Thin fetch wrapper over the generated API, matching the contract the
// generated client uses:
//
//   GET    /api/<obj>              -> [view, ...]
//   GET    /api/<obj>/{id}         -> object
//   POST   /api/<obj>   body view  -> view + id
//   PUT    /api/<obj>/{id}         -> view + id
//   DELETE /api/<obj>/{id}
//
// Runtime config comes from /config.json (same file the generated client
// reads) so the same build can point at different environments. If that file
// is absent -- e.g. a bare `npm run dev` with no backend -- we fall back to
// the API's conventional dev origin and let the probe below fail fast, which
// flips the app into offline/mock mode.

import { apiVar, type Dataset, type TableName } from "./types";

// The Rust API binds to the first free port in 5200-5300 (see START_PORT in
// gen/server/api/main.generated.rs), so 5200 is the overwhelmingly common
// case. This is only a fallback -- the real value comes from config.json.
const DEFAULT_API_BASE = "http://localhost:5200";

export interface AppConfig {
  apiBaseUrl: string;
  /**
   * Optional value for the X-User header. The API is generated --noauth: it
   * takes the caller's identity from X-User and, when that is absent, falls
   * back to the *server process's* OS user. Since the database seed script
   * (traqr.currentuser.generated.sql) creates a principal whose username is
   * that same OS user, the no-header path normally authorizes fine. Set this
   * only when the API runs as a different user than the seeded principal.
   */
  apiUser?: string;
}

let configPromise: Promise<AppConfig> | null = null;

/**
 * Loads /config.json. Note the trap this used to fall into: a Vite dev server
 * with no such file answers the request with index.html and a 200, so a naive
 * `r.ok ? r.json() : {}` throws a JSON parse error and silently falls back to
 * a default. We check the payload actually looks like JSON and log loudly
 * otherwise -- a misconfigured base URL should be obvious, not silent.
 */
export function loadConfig(): Promise<AppConfig> {
  if (!configPromise) {
    configPromise = (async (): Promise<AppConfig> => {
      try {
        const response = await fetch("/config.json", { cache: "no-store" });
        const text = await response.text();

        if (!response.ok) {
          console.warn(`[traqr] /config.json returned ${response.status}; using ${DEFAULT_API_BASE}`);
          return { apiBaseUrl: DEFAULT_API_BASE };
        }
        if (text.trimStart().startsWith("<")) {
          console.warn(
            `[traqr] /config.json served HTML (the dev server's SPA fallback), not JSON. ` +
              `Check the serve-usr-config plugin in vite.config.ts. Using ${DEFAULT_API_BASE}`,
          );
          return { apiBaseUrl: DEFAULT_API_BASE };
        }

        const parsed = JSON.parse(text) as Partial<AppConfig>;
        const apiBaseUrl = (parsed.apiBaseUrl || DEFAULT_API_BASE).replace(/\/+$/, "");
        console.info(`[traqr] API base URL: ${apiBaseUrl}`);
        return { apiBaseUrl, apiUser: parsed.apiUser };
      } catch (err) {
        console.warn(`[traqr] could not read /config.json (${String(err)}); using ${DEFAULT_API_BASE}`);
        return { apiBaseUrl: DEFAULT_API_BASE };
      }
    })();
  }
  return configPromise;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiClient {
  readonly baseUrl: string;
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: unknown): Promise<T>;
  put<T>(path: string, body: unknown): Promise<T>;
  del(path: string): Promise<void>;
}

export function createApiClient(baseUrl: string, apiUser?: string): ApiClient {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        // Identity for the --noauth server's RBAC check. Omitted entirely when
        // unset so the server's own OS-user fallback applies.
        ...(apiUser ? { "X-User": apiUser } : {}),
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      throw new ApiError(
        `${init?.method ?? "GET"} ${path} failed: ${response.status} ${response.statusText}`,
        response.status,
      );
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    baseUrl,
    get: <T,>(path: string) => request<T>(path),
    post: <T,>(path: string, body: unknown) =>
      request<T>(path, { method: "POST", body: JSON.stringify(body) }),
    put: <T,>(path: string, body: unknown) =>
      request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
    del: (path: string) => request<void>(path, { method: "DELETE" }),
  };
}

/** Loads every table in one shot. Rejects if any table is unreachable. */
export async function fetchDataset(
  api: ApiClient,
  tables: TableName[],
  signal?: AbortSignal,
): Promise<Dataset> {
  const entries = await Promise.all(
    tables.map(async (table) => {
      const rows = await withTimeout(api.get<unknown[]>(`/api/${apiVar(table)}`), 8000, signal);
      // The server soft-deletes, so filter to the live rows the UI should see.
      const live = (rows as { is_active?: number }[]).filter(
        (r) => r.is_active === undefined || r.is_active === 1,
      );
      return [table, live] as const;
    }),
  );
  return Object.fromEntries(entries) as unknown as Dataset;
}

function withTimeout<T>(promise: Promise<T>, ms: number, signal?: AbortSignal): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Request timed out after ${ms}ms`)), ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("aborted"));
    });
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/**
 * Opens the SSE stream the API publishes row changes on, so a board open in
 * two tabs stays in sync.
 *
 * EventSource cannot set request headers, so the stream is not gated by the
 * normal header path. Instead the server wants a short-lived, single-use
 * ticket minted over a normal POST, passed as a query param -- see
 * `redeem_stream_ticket` / `is_notification_stream_request` in the API. Hitting
 * /api/Notification/stream directly returns 401.
 */
export async function openNotificationStream(api: ApiClient): Promise<EventSource> {
  const { ticket } = await api.post<{ ticket: string }>("/api/Notification/stream-ticket", {});
  return new EventSource(
    `${api.baseUrl}/api/Notification/stream?ticket=${encodeURIComponent(ticket)}`,
  );
}

export interface PropertyUpdateMessage {
  DomainObjectName: string;
  InstanceId: number;
  JsonData: string;
  Timestamp: string;
}
