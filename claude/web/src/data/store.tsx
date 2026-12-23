import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  ApiError,
  createApiClient,
  fetchDataset,
  loadConfig,
  openNotificationStream,
  type ApiClient,
} from "./api";
import { createMockDataset } from "./mockData";
import { apiVar, TABLE_ORDER, type Dataset, type TableName } from "./types";

/**
 * Where the data on screen came from:
 *   loading -- still probing the API
 *   live    -- talking to a real backend; writes are persisted
 *   offline -- the API was unreachable, so we seeded from the bundled sample
 *              data. The app stays fully interactive; writes live in memory
 *              only and are lost on refresh.
 */
export type DataMode = "loading" | "live" | "offline";

interface StoreValue {
  data: Dataset;
  mode: DataMode;
  /** Why we fell back, for the offline banner. */
  offlineReason: string | null;
  /** The signed-in member. The API has no session concept here, so we pick one. */
  currentUserId: number;
  setCurrentUserId: (id: number) => void;

  /** Insert or update a row. Returns the row as stored (with a real id). */
  upsert: <T extends TableName>(table: T, row: Partial<Dataset[T][number]>) => Dataset[T][number];
  /** Remove a row and any rows that reference it from a junction table. */
  remove: (table: TableName, id: number) => void;
  reload: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

type Row = { id: number } & Record<string, unknown>;

function nextId(rows: { id: number }[]): number {
  return rows.reduce((max, r) => Math.max(max, r.id), 99) + 1;
}

/**
 * Turns a fetch/API failure into something a human can act on. "Failed to
 * fetch" alone is what made this look permanently offline.
 */
function explainFailure(err: unknown, baseUrl: string): string {
  const where = baseUrl || "the API";

  if (err instanceof ApiError) {
    if (err.status === 401 || err.status === 403) {
      return (
        `${where} rejected the request (${err.status}). The API is generated --noauth, so it ` +
        `authorizes against the X-User header or, when absent, the server's own OS user. ` +
        `Add "apiUser" to usr/web/public/config.json matching a row in core.principal.`
      );
    }
    if (err.status === 404) {
      return `${where} returned 404 for a table route — is that the API server, and is it the traqr build?`;
    }
    if (err.status >= 500) {
      return `${where} returned ${err.status}. Check the API log (bin/logs/api.log) — often a database connection problem.`;
    }
    return `${where} returned ${err.status}.`;
  }

  const message = err instanceof Error ? err.message : String(err);
  if (message.includes("timed out")) {
    return `${where} did not respond in time. Is the API still starting up?`;
  }
  // Browsers report both connection-refused and CORS rejections this way.
  return (
    `Could not reach ${where} (${message}). Start it with bin/api.sh, and confirm the ` +
    `apiBaseUrl in usr/web/public/config.json matches the port it bound to.`
  );
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Dataset>(() => createMockDataset());
  const [mode, setMode] = useState<DataMode>("loading");
  const [offlineReason, setOfflineReason] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState(100);
  const [reloadKey, setReloadKey] = useState(0);
  const apiRef = useRef<ApiClient | null>(null);

  // --- Load: try the live API, fall back to the bundled sample data --------
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      setMode("loading");
      let baseUrl = "";
      try {
        const config = await loadConfig();
        baseUrl = config.apiBaseUrl;
        const api = createApiClient(config.apiBaseUrl, config.apiUser);
        apiRef.current = api;

        const live = await fetchDataset(api, TABLE_ORDER, controller.signal);
        if (cancelled) return;

        // An empty database is not a useful demo -- treat "reachable but
        // unseeded" as offline so the user still sees the sample content.
        if (live.task.length === 0 && live.project.length === 0) {
          setData(createMockDataset());
          setMode("offline");
          setOfflineReason(
            `Connected to ${baseUrl}, but it returned no projects or issues. ` +
              `Seed the database with bin/import_data.sh.`,
          );
          return;
        }

        console.info(
          `[traqr] live: ${live.task.length} issues, ${live.project.length} projects from ${baseUrl}`,
        );
        setData(live);
        setMode("live");
        setOfflineReason(null);
      } catch (err) {
        if (cancelled) return;
        apiRef.current = null;
        setData(createMockDataset());
        setMode("offline");
        setOfflineReason(explainFailure(err, baseUrl));
        console.warn(`[traqr] falling back to bundled sample data:`, err);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey]);

  // --- Live updates from other clients -------------------------------------
  useEffect(() => {
    if (mode !== "live" || !apiRef.current) return;

    let source: EventSource | null = null;
    let cancelled = false;
    // A change from elsewhere is rare in a demo and cheap to absorb, so just
    // refetch rather than reconciling a single row.
    const onUpdate = () => setReloadKey((k) => k + 1);

    // Minting the stream ticket is a POST, so this is async and may resolve
    // after unmount -- hence the cancelled guard.
    openNotificationStream(apiRef.current)
      .then((es) => {
        if (cancelled) {
          es.close();
          return;
        }
        source = es;
        es.addEventListener("PropertyUpdated", onUpdate);
        es.onerror = () => es.close();
      })
      .catch((err) => {
        // Live data still works without the stream; it just won't auto-refresh.
        console.warn("[traqr] real-time updates unavailable:", err);
      });

    return () => {
      cancelled = true;
      source?.removeEventListener("PropertyUpdated", onUpdate);
      source?.close();
    };
  }, [mode]);

  // --- Writes: optimistic locally, best-effort to the server ---------------
  const upsert = useCallback(
    <T extends TableName>(table: T, patch: Partial<Dataset[T][number]>): Dataset[T][number] => {
      let stored!: Dataset[T][number];

      setData((current) => {
        const rows = current[table] as unknown as Row[];
        const patchRow = patch as unknown as Partial<Row>;
        const existingIndex =
          patchRow.id !== undefined ? rows.findIndex((r) => r.id === patchRow.id) : -1;

        let next: Row[];
        if (existingIndex >= 0) {
          const merged = { ...rows[existingIndex], ...patchRow } as Row;
          next = [...rows];
          next[existingIndex] = merged;
          stored = merged as unknown as Dataset[T][number];
        } else {
          const id = patchRow.id ?? nextId(rows);
          const created = { is_active: 1, ...patchRow, id, txn_id: id } as Row;
          next = [...rows, created];
          stored = created as unknown as Dataset[T][number];
        }
        return { ...current, [table]: next } as Dataset;
      });

      const api = apiRef.current;
      if (api) {
        const isUpdate = (patch as { id?: number }).id !== undefined;
        const path = `/api/${apiVar(table)}`;
        const send = isUpdate
          ? api.put(`${path}/${(patch as { id: number }).id}`, stored)
          : api.post(path, stored);
        send.catch((err) => console.error(`Failed to save ${table}`, err));
      }

      return stored;
    },
    [],
  );

  const remove = useCallback((table: TableName, id: number) => {
    setData((current) => {
      const next = { ...current } as Dataset;
      (next[table] as unknown as Row[]) = (
        current[table] as unknown as Row[]
      ).filter((r) => r.id !== id);

      // Cascade: drop rows that would otherwise dangle.
      if (table === "task") {
        next.task_label = current.task_label.filter((r) => r.task_id !== id);
        next.task_link = current.task_link.filter(
          (r) => r.task_id !== id && r.related_task_id !== id,
        );
        next.task_watcher = current.task_watcher.filter((r) => r.task_id !== id);
        next.comment = current.comment.filter((r) => r.task_id !== id);
        next.attachment = current.attachment.filter((r) => r.task_id !== id);
        next.worklog = current.worklog.filter((r) => r.task_id !== id);
        next.task = next.task.map((t) =>
          t.parent_task_id === id ? { ...t, parent_task_id: null } : t,
        );
      }
      if (table === "label") {
        next.task_label = current.task_label.filter((r) => r.label_id !== id);
      }
      return next;
    });

    apiRef.current
      ?.del(`/api/${apiVar(table)}/${id}`)
      .catch((err) => console.error(`Failed to delete ${table} ${id}`, err));
  }, []);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const value = useMemo<StoreValue>(
    () => ({
      data,
      mode,
      offlineReason,
      currentUserId,
      setCurrentUserId,
      upsert,
      remove,
      reload,
    }),
    [data, mode, offlineReason, currentUserId, upsert, remove, reload],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}

export function useData(): Dataset {
  return useStore().data;
}
