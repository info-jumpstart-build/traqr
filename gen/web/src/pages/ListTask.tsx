import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApiClient, openNotificationStream, type ApiClient } from "../api/apiClient";
import DataTable, { type DataTableColumn } from "../components/DataTable";

// Row shape returned by GET /api/task and /api/task/view/{id}
// -- matches the TaskView class generated for the dotnet/rust servers.
export interface TaskView {
  id: number;
  project_id: number;
  title: string;
  description: string;
  status_id: number;
  priority_id: number;
  assigned_to: number;
  due_date: string;
  estimate_hours: number;
  epic_id: number;
  sprint_id: number;
  parent_task_id: number;
  component_id: number;
  fix_version_id: number;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
  project_team_id: number;
  project_name: string;
  status_name: string;
  priority_name: string;
  assigned_to_team_id: number;
  assigned_to_first_name: string;
  assigned_to_last_name: string;
  epic_project_id: number;
  epic_name: string;
  sprint_project_id: number;
  sprint_name: string;
  parent_task_project_id: number;
  parent_task_title: string;
  component_project_id: number;
  component_name: string;
  fix_version_project_id: number;
  fix_version_name: string;
}

const DOMAIN_OBJECT_NAME = "Task";

const columns: DataTableColumn[] = [
  { key: "id", label: "Task ID" },
  { key: "title", label: "Title" },
  { key: "description", label: "Description" },
  { key: "assigned_to", label: "Assigned To" },
  { key: "due_date", label: "Due Date" },
  { key: "estimate_hours", label: "Estimate (hrs)" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
  { key: "project_team_id", label: "Project Team" },
  { key: "project_name", label: "Project" },
  { key: "status_name", label: "Status" },
  { key: "priority_name", label: "Priority" },
  { key: "assigned_to_team_id", label: "Assigned To Team" },
  { key: "assigned_to_first_name", label: "Assigned To First Name" },
  { key: "assigned_to_last_name", label: "Assigned To Last Name" },
  { key: "epic_project_id", label: "Epic Project" },
  { key: "epic_name", label: "Epic" },
  { key: "sprint_project_id", label: "Sprint Project" },
  { key: "sprint_name", label: "Sprint" },
  { key: "parent_task_project_id", label: "Parent Task Project" },
  { key: "parent_task_title", label: "Parent Task Title" },
  { key: "component_project_id", label: "Component Project" },
  { key: "component_name", label: "Component" },
  { key: "fix_version_project_id", label: "Fix Version Project" },
  { key: "fix_version_name", label: "Fix Version" },
];

// Matches the server's PropertyUpdateMessage (see
// server/dotnet/api/EventAggregator.core.cs.cshtml and
// shared/rust/logic/notification.core.rs.cshtml) -- PascalCase field names
// and all, since it is serialized once and shared verbatim by every client,
// Blazor included.
interface PropertyUpdateMessage {
  DomainObjectName: string;
  InstanceId: number;
  JsonData: string;
  Timestamp: string;
}

async function fetchList(api: ApiClient): Promise<TaskView[]> {
  return api.get<TaskView[]>("/api/task");
}

export default function ListTask() {
  const api = useApiClient();
  const navigate = useNavigate();
  const location = useLocation();

  const [list, setList] = useState<TaskView[] | null>(null);
  // Typed via the initial value's "as" cast (rather than useRef<EventSource
  // | null>(...)) -- a bare `Identifier<...>` outside a `<text>`-wrapped code
  // region can make RazorLight's markup parser mistake it for an HTML/JSX
  // tag opening.
  const sseRef = useRef(null as EventSource | null);

  // Mirrors the current `list` state so the SSE handler below (registered
  // once per `api` change, not per render) always sees the latest data
  // instead of the value captured when the effect first ran.
  const listRef = useRef<TaskView[] | null>(null);
  useEffect(() => {
    listRef.current = list;
  }, [list]);

  const reloadList = useCallback(async () => {
    try {
      setList(await fetchList(api));
    } catch (err) {
      console.error("ListTask: error reloading list", err);
    }
  }, [api]);

  useEffect(() => {
    let cancelled = false;

    fetchList(api)
      .then((data) => {
        if (!cancelled) setList(data);
      })
      .catch((err) => console.error("ListTask: error loading list", err));

    return () => {
      cancelled = true;
    };
  }, [api]);

  // Real-time updates arrive over Server-Sent Events -- the same
  // GET /api/Notification/stream the Blazor client's notifications.js
  // interop connects to. The browser's native EventSource needs no interop
  // layer here and reconnects on its own; we just clean up on unmount.
  // Opening it is async (openNotificationStream first mints a stream ticket
  // over a normal, authenticated POST, since EventSource can't send an
  // Authorization header itself), so this guards against the effect's
  // cleanup running before that mint call resolves.
  useEffect(() => {
    let cancelled = false;

    openNotificationStream(api)
      .then((source) => {
        if (cancelled) {
          source.close();
          return;
        }
        sseRef.current = source;

        // MessageEvent's generic parameter defaults to `any` when omitted, so
        // this stays a bare `MessageEvent` rather than `MessageEvent<string>`
        // (same reasoning as the sseRef declaration above).
        source.addEventListener("PropertyUpdated", async (event: MessageEvent) => {
          try {
            const message: PropertyUpdateMessage = JSON.parse(event.data);
            if (message.DomainObjectName !== DOMAIN_OBJECT_NAME) return;

            const index = (listRef.current ?? []).findIndex((item) => item.id === message.InstanceId);
            if (index >= 0) {
              const updated = await api.get<TaskView>(`/api/task/view/${message.InstanceId}`);
              setList((current) => {
                if (!current) return current;
                const next = [...current];
                const i = next.findIndex((item) => item.id === message.InstanceId);
                if (i >= 0) next[i] = updated;
                return next;
              });
            } else {
              await reloadList();
            }
          } catch (err) {
            console.error("ListTask: error handling notification", err);
          }
        });
      })
      .catch((err) => console.error("ListTask: error opening notification stream", err));

    return () => {
      cancelled = true;
      sseRef.current?.close();
      sseRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  function onAdd() {
    const returnUrl = encodeURIComponent(location.pathname);
    navigate(`/edit-task?returnUrl=${returnUrl}`);
  }

  function onEdit(item: TaskView) {
    const returnUrl = encodeURIComponent(location.pathname);
    navigate(`/edit-task/${item.id}?returnUrl=${returnUrl}`);
  }

  return (
    <>
      <h1>Task</h1>
      <p>This page demonstrates fetching Task data from the server.</p>

      <DataTable data={list} columns={columns} showActions showAddButton onEdit={onEdit} onAdd={onAdd} />
    </>
  );
}
