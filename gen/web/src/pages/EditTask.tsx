import { useEffect, useMemo, useState, type FormEventHandler, type ReactNode } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useApiClient } from "../api/apiClient";
import DataTable, { type DataTableColumn } from "../components/DataTable";
import TabControl, { type TabItem } from "../components/TabControl";
import "../styles/editForm.css";
import type { Dispatch, SetStateAction } from "react";

// Raw shape sent/received by GET|POST|PUT /api/task[/{id}] -- matches
// the Task domain class generated for the dotnet/rust servers (every
// attribute, unlike the *View interface the list page works with).
export interface Task {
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
}

// History rows are the same shape as the live record (see
// shared/dotnet/domain/template.generated.cs.cshtml's "TaskHistory : Task").
export type TaskHistory = Task;


// Raw shape returned by GET /api/task/{id}/{child}_{role} for the
// "Comment" child relationship(s) below.
interface CommentRow {
  id: number;
  task_id: number;
  author_id: number;
  author_team_id: number;
  author_first_name: string;
  author_last_name: string;
  body: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/task/{id}/{child}_{role} for the
// "Attachment" child relationship(s) below.
interface AttachmentRow {
  id: number;
  task_id: number;
  file_name: string;
  file_url: string;
  uploaded_by: number;
  file_size: number;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/task/{id}/{child}_{role} for the
// "Worklog" child relationship(s) below.
interface WorklogRow {
  id: number;
  task_id: number;
  member_id: number;
  member_team_id: number;
  member_first_name: string;
  member_last_name: string;
  work_date: string;
  hours_spent: number;
  description: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Matches EnumHelper (shared/dotnet/common/EnumHelper.cs.cshtml): the option
// list behind every FK/enum dropdown.
interface EnumOption {
  id: number;
  rwkString: string;
}


// Matches MapOption (shared/dotnet/common/MapOption.cs.cshtml): one row of a
// many-to-many relationship checklist tab -- GET /api/task/{id}/map/{other}_{role}.
interface MapOption {
  id: number;
  label: string;
  mapped: boolean;
}

// Flips one option's checked state within a Set<id> -- shared by every
// map-relationship checklist tab below (each backed by its own
// useState<Set<number>>). Entity-escaped nested generics here --
// bare nested generic brackets inside this markup excursion get parsed as
// HTML tags by RazorLight's markup tokenizer, which never finds a matching
// close and fails. Avoid writing angle brackets literally in comments in
// this region -- use words instead, or entity-escape them.
function toggleMapChecked(setChecked: Dispatch<SetStateAction<Set<number>>>, optionId: number, checked: boolean) {
  setChecked((current) => {
    const next = new Set(current);
    if (checked) next.add(optionId);
    else next.delete(optionId);
    return next;
  });
}

interface FormField {
  key: string;
  label: string;
  kind: "string" | "number" | "boolean" | "date" | "enum";
  fkVar: string;
  isGlobal: boolean;
  isId: boolean;
}

const FORM_FIELDS: FormField[] = [
  { key: "id", label: "Task ID", kind: "number", fkVar: "", isGlobal: false, isId: true },
  { key: "project_id", label: "Project", kind: "enum", fkVar: "project", isGlobal: false, isId: false },
  { key: "title", label: "Title", kind: "string", fkVar: "", isGlobal: false, isId: false },
  { key: "description", label: "Description", kind: "string", fkVar: "", isGlobal: false, isId: false },
  { key: "status_id", label: "Status", kind: "enum", fkVar: "taskstatus", isGlobal: false, isId: false },
  { key: "priority_id", label: "Priority", kind: "enum", fkVar: "priority", isGlobal: false, isId: false },
  { key: "assigned_to", label: "Assigned To", kind: "enum", fkVar: "member", isGlobal: false, isId: false },
  { key: "due_date", label: "Due Date", kind: "date", fkVar: "", isGlobal: false, isId: false },
  { key: "estimate_hours", label: "Estimate (hrs)", kind: "number", fkVar: "", isGlobal: false, isId: false },
  { key: "epic_id", label: "Epic", kind: "enum", fkVar: "epic", isGlobal: false, isId: false },
  { key: "sprint_id", label: "Sprint", kind: "enum", fkVar: "sprint", isGlobal: false, isId: false },
  { key: "parent_task_id", label: "Parent Task", kind: "enum", fkVar: "task", isGlobal: false, isId: false },
  { key: "component_id", label: "Component", kind: "enum", fkVar: "component", isGlobal: false, isId: false },
  { key: "fix_version_id", label: "Fix Version", kind: "enum", fkVar: "version", isGlobal: false, isId: false },
  { key: "is_active", label: "Active", kind: "number", fkVar: "", isGlobal: true, isId: false },
  { key: "created_by", label: "Created By", kind: "string", fkVar: "", isGlobal: true, isId: false },
  { key: "last_updated", label: "Last Updated", kind: "date", fkVar: "", isGlobal: true, isId: false },
  { key: "last_updated_by", label: "Last Updated By", kind: "string", fkVar: "", isGlobal: true, isId: false },
  { key: "txn_id", label: "Txn Id", kind: "number", fkVar: "", isGlobal: true, isId: false },
];

const OWN_COLUMNS: DataTableColumn[] = [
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
];


const COMMENT_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Comment ID" },
  { key: "author_team_id", label: "Author Team" },
  { key: "author_first_name", label: "Author First Name" },
  { key: "author_last_name", label: "Author Last Name" },
  { key: "body", label: "Comment" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const ATTACHMENT_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Attachment ID" },
  { key: "file_name", label: "File Name" },
  { key: "file_url", label: "File URL" },
  { key: "uploaded_by", label: "Uploaded By" },
  { key: "file_size", label: "File Size (bytes)" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const WORKLOG_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Worklog ID" },
  { key: "member_team_id", label: "Member Team" },
  { key: "member_first_name", label: "Member First Name" },
  { key: "member_last_name", label: "Member Last Name" },
  { key: "work_date", label: "Work Date" },
  { key: "hours_spent", label: "Hours Spent" },
  { key: "description", label: "Description" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

// Read-only display text for global/audit fields (field.isGlobal below) --
// same null/blank handling as DataTable.tsx.cshtml's formatValue, plus a
// friendlier Yes/No for booleans like is_active.
function formatReadOnlyValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function defaultValueForKind(kind: FormField["kind"]): string | number | boolean {
  switch (kind) {
    case "number":
    case "enum":
      return 0;
    case "boolean":
      return false;
    default:
      return "";
  }
}

function createEmptyTask(): Task {
  // Plain index-signature object type here (rather than a generic
  // Record-of-string-to-unknown type) -- RazorLight's markup parser can
  // mistake a bare generic type argument for the start of an HTML/JSX tag
  // when it appears in markup mode, so every such generic in this file is
  // written to avoid a bare angle bracket following an identifier.
  const obj: { [key: string]: unknown } = {};
  for (const field of FORM_FIELDS) {
    obj[field.key] = defaultValueForKind(field.kind);
  }
  return obj as unknown as Task;
}

// Not written as a generic function (only ever called with FORM_FIELDS
// below) -- a bare type-parameter angle bracket here trips the same
// RazorLight tag-detection issue described above.
function chunkFormFields(items: FormField[], size: number): FormField[][] {
  const rows: FormField[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export default function EditTask() {
  const api = useApiClient();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const id = params.id ? Number(params.id) : null;

  const returnUrl = useMemo(() => new URLSearchParams(location.search).get("returnUrl"), [location.search]);

  const [formData, setFormData] = useState<Task>(() => createEmptyTask());
  const [historyList, setHistoryList] = useState<TaskHistory[] | null>(null);
  const [enumOptions, setEnumOptions] = useState({} as { [key: string]: EnumOption[] });
  const [activeTab, setActiveTab] = useState(0);
  const [activeChildTab, setActiveChildTab] = useState(0);
  const [task_parent_taskList, set_task_parent_taskList] = useState<Task[] | null>(null);
  const [comment_taskList, set_comment_taskList] = useState<CommentRow[] | null>(null);
  const [attachment_taskList, set_attachment_taskList] = useState<AttachmentRow[] | null>(null);
  const [worklog_taskList, set_worklog_taskList] = useState<WorklogRow[] | null>(null);
  const [label_label_Options, set_label_label_Options] = useState<MapOption[] | null>(null);
  const [label_label_Checked, set_label_label_Checked] = useState<Set<number>>(() => new Set());
  const [task_related_task_Options, set_task_related_task_Options] = useState<MapOption[] | null>(null);
  const [task_related_task_Checked, set_task_related_task_Checked] = useState<Set<number>>(() => new Set());
  const [task_task_Options, set_task_task_Options] = useState<MapOption[] | null>(null);
  const [task_task_Checked, set_task_task_Checked] = useState<Set<number>>(() => new Set());
  const [member_member_Options, set_member_member_Options] = useState<MapOption[] | null>(null);
  const [member_member_Checked, set_member_member_Checked] = useState<Set<number>>(() => new Set());

  // Loads the record (plus history/children) when editing an existing row;
  // resets to a blank record when navigating to the "create" route.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (id == null) {
        setFormData(createEmptyTask());
        setHistoryList(null);
        return;
      }

      try {
        const record = await api.get<Task>(`/api/task/${id}`);
        if (!cancelled) setFormData(record);
      } catch (err) {
        console.error("EditTask: error loading record", err);
      }

      try {
        const history = await api.get<TaskHistory[]>(`/api/task/${id}/history`);
        if (!cancelled) setHistoryList(history);
      } catch (err) {
        console.error("EditTask: error loading history", err);
        if (!cancelled) setHistoryList([]);
      }

      try {
        const task_parent_task = await api.get<Task[]>(
          `/api/task/${id}/task_parent_task`,
        );
        if (!cancelled) set_task_parent_taskList(task_parent_task);
      } catch (err) {
        console.error("EditTask: error loading task_parent_task", err);
        if (!cancelled) set_task_parent_taskList([]);
      }

      try {
        const comment_task = await api.get<CommentRow[]>(
          `/api/task/${id}/comment_task`,
        );
        if (!cancelled) set_comment_taskList(comment_task);
      } catch (err) {
        console.error("EditTask: error loading comment_task", err);
        if (!cancelled) set_comment_taskList([]);
      }

      try {
        const attachment_task = await api.get<AttachmentRow[]>(
          `/api/task/${id}/attachment_task`,
        );
        if (!cancelled) set_attachment_taskList(attachment_task);
      } catch (err) {
        console.error("EditTask: error loading attachment_task", err);
        if (!cancelled) set_attachment_taskList([]);
      }

      try {
        const worklog_task = await api.get<WorklogRow[]>(
          `/api/task/${id}/worklog_task`,
        );
        if (!cancelled) set_worklog_taskList(worklog_task);
      } catch (err) {
        console.error("EditTask: error loading worklog_task", err);
        if (!cancelled) set_worklog_taskList([]);
      }

      try {
        const label_label_options = await api.get<MapOption[]>(
          `/api/task/${id}/map/label_label`,
        );
        if (!cancelled) {
          set_label_label_Options(label_label_options);
          set_label_label_Checked(
            new Set(label_label_options.filter((o) => o.mapped).map((o) => o.id)),
          );
        }
      } catch (err) {
        console.error("EditTask: error loading label_label map", err);
        if (!cancelled) set_label_label_Options([]);
      }

      try {
        const task_related_task_options = await api.get<MapOption[]>(
          `/api/task/${id}/map/task_related_task`,
        );
        if (!cancelled) {
          set_task_related_task_Options(task_related_task_options);
          set_task_related_task_Checked(
            new Set(task_related_task_options.filter((o) => o.mapped).map((o) => o.id)),
          );
        }
      } catch (err) {
        console.error("EditTask: error loading task_related_task map", err);
        if (!cancelled) set_task_related_task_Options([]);
      }

      try {
        const task_task_options = await api.get<MapOption[]>(
          `/api/task/${id}/map/task_task`,
        );
        if (!cancelled) {
          set_task_task_Options(task_task_options);
          set_task_task_Checked(
            new Set(task_task_options.filter((o) => o.mapped).map((o) => o.id)),
          );
        }
      } catch (err) {
        console.error("EditTask: error loading task_task map", err);
        if (!cancelled) set_task_task_Options([]);
      }

      try {
        const member_member_options = await api.get<MapOption[]>(
          `/api/task/${id}/map/member_member`,
        );
        if (!cancelled) {
          set_member_member_Options(member_member_options);
          set_member_member_Checked(
            new Set(member_member_options.filter((o) => o.mapped).map((o) => o.id)),
          );
        }
      } catch (err) {
        console.error("EditTask: error loading member_member map", err);
        if (!cancelled) set_member_member_Options([]);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, api]);

  // Enum/parent dropdown options -- needed for both create and edit, same as
  // Blazor's LoadEnumData() (called unconditionally in OnParametersSetAsync).
  useEffect(() => {
    let cancelled = false;

    Promise.all(
      FORM_FIELDS.filter((f) => f.kind === "enum").map(async (field) => {
        const options = (await api.get(`/api/${field.fkVar}/enum`)) as EnumOption[];
        return [field.key, options] as const;
      }),
    )
      .then((entries) => {
        if (!cancelled) setEnumOptions(Object.fromEntries(entries));
      })
      .catch((err) => console.error("EditTask: error loading enum options", err));

    return () => {
      cancelled = true;
    };
  }, [api]);

  function setField(key: string, value: string | number | boolean) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  // Typed via the FormEventHandler variable annotation (using its default
  // type parameter) rather than an inline generic FormEvent parameter
  // annotation -- same bare-generic issue as elsewhere in this file.
  const handleSubmit: FormEventHandler = async (e) => {
    e.preventDefault();
    try {
      if (id == null) {
        await api.post<Task>("/api/task", formData);
      } else {
        await api.put<Task>(`/api/task/${id}`, formData);

        // Apply every map-relationship checklist alongside the object save --
        // only meaningful for an existing record, since a brand-new record
        // has no checklist to have edited yet (mirrors the Delete button
        // above, and the child-relationship tabs, which are likewise only
        // loaded once id is known).
        try {
          await api.put<void>(
            `/api/task/${id}/map/label_label`,
            Array.from(label_label_Checked),
          );
        } catch (err) {
          console.error("EditTask: error saving label_label map", err);
        }
        try {
          await api.put<void>(
            `/api/task/${id}/map/task_related_task`,
            Array.from(task_related_task_Checked),
          );
        } catch (err) {
          console.error("EditTask: error saving task_related_task map", err);
        }
        try {
          await api.put<void>(
            `/api/task/${id}/map/task_task`,
            Array.from(task_task_Checked),
          );
        } catch (err) {
          console.error("EditTask: error saving task_task map", err);
        }
        try {
          await api.put<void>(
            `/api/task/${id}/map/member_member`,
            Array.from(member_member_Checked),
          );
        } catch (err) {
          console.error("EditTask: error saving member_member map", err);
        }
      }
    } catch (err) {
      console.error("EditTask: error saving task", err);
    }
    navigate(returnUrl ?? "/task");
  };

  function handleCancel() {
    navigate(returnUrl ?? "/task");
  }

  // Soft delete -- DELETE /api/task/{id} sets is_active=0 server-side
  // (see TaskLogic.delete() / server/dotnet/api/template.api.generated.cs.cshtml's
  // Delete action), it doesn't remove the row. Only meaningful for an
  // existing record, so the button below is hidden while creating a new one.
  async function handleDelete() {
    if (id == null) return;
    // window.confirm here (rather than a custom modal) matches the plain
    // browser confirm() the Blazor Edit page uses via JS interop below --
    // keeps both clients' delete confirmation behavior identical.
    if (!window.confirm(`Delete this Task? This cannot be undone.`)) return;
    try {
      await api.del(`/api/task/${id}`);
    } catch (err) {
      console.error("EditTask: error deleting task", err);
      return;
    }
    navigate(returnUrl ?? "/task");
  }

  const rwkString = [formData.title]
    .filter((v) => v !== null && v !== undefined && v !== "")
    .join(" ");

  // The "id" field is dropped from the form entirely while creating a new
  // record (there's no id yet) and rendered read-only below while editing an
  // existing one -- see the isId comment on formFields above.
  const visibleFields = id == null ? FORM_FIELDS.filter((f) => !f.isId) : FORM_FIELDS;
  const fieldRows = chunkFormFields(visibleFields, 3);
  const values = formData as unknown as { [key: string]: unknown };

  const editTabContent: ReactNode = (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <table className="table table-borderless">
          <tbody>
            {fieldRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((field) => (
                  <td key={field.key} style={{ width: "33%", padding: "0.5rem" }}>
                    <div className="mb-2">
                      <label htmlFor={field.key} className="form-label">
                        {field.label}
                      </label>
                      {field.isGlobal || field.isId ? (
                        <div id={field.key} className="form-control-plaintext">
                          {formatReadOnlyValue(values[field.key])}
                        </div>
                      ) : field.kind === "enum" ? (
                        <select
                          id={field.key}
                          className="form-control"
                          value={String(values[field.key] ?? "")}
                          onChange={(e) => setField(field.key, Number(e.target.value) || 0)}
                        >
                          <option value="">-- Select --</option>
                          {(enumOptions[field.key] ?? []).map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.rwkString}
                            </option>
                          ))}
                        </select>
                      ) : field.kind === "boolean" ? (
                        <input
                          id={field.key}
                          type="checkbox"
                          className="form-check-input"
                          checked={Boolean(values[field.key])}
                          onChange={(e) => setField(field.key, e.target.checked)}
                        />
                      ) : field.kind === "number" ? (
                        <input
                          id={field.key}
                          type="number"
                          className="form-control"
                          value={String(values[field.key] ?? 0)}
                          onChange={(e) => setField(field.key, Number(e.target.value) || 0)}
                        />
                      ) : field.kind === "date" ? (
                        <input
                          id={field.key}
                          type="date"
                          className="form-control"
                          value={String(values[field.key] ?? "").slice(0, 10)}
                          onChange={(e) => setField(field.key, e.target.value)}
                        />
                      ) : (
                        <input
                          id={field.key}
                          type="text"
                          className="form-control"
                          value={String(values[field.key] ?? "")}
                          onChange={(e) => setField(field.key, e.target.value)}
                        />
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-3 d-flex justify-content-between align-items-center">
        <div>
          <button type="submit" className="btn btn-primary">
            Save
          </button>
          <button type="button" className="btn btn-secondary ms-2" onClick={handleCancel}>
            Cancel
          </button>
        </div>
        {id != null && (
          <button
            type="button"
            className="btn"
            style={{ backgroundColor: "#8b0000", color: "#fff" }}
            onClick={handleDelete}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );

  const historyTabContent: ReactNode = (
    <div className="mt-3">
      <div className="alert alert-info">History records: {historyList?.length ?? 0}</div>
      <DataTable data={historyList} columns={OWN_COLUMNS} showActions={false} showAddButton={false} />
    </div>
  );

  const editTabs: TabItem[] = [
    { title: "Edit", content: editTabContent },
    { title: "History", content: historyTabContent },
  ];


  const childTabs: TabItem[] = [

    {
      title: "Task",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Parent Task records: {task_parent_taskList?.length ?? 0}
          </div>
          <DataTable
            data={task_parent_taskList}
            columns={OWN_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-task/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Comment",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Task records: {comment_taskList?.length ?? 0}
          </div>
          <DataTable
            data={comment_taskList}
            columns={COMMENT_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-comment/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Attachment",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Task records: {attachment_taskList?.length ?? 0}
          </div>
          <DataTable
            data={attachment_taskList}
            columns={ATTACHMENT_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-attachment/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Worklog",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Task records: {worklog_taskList?.length ?? 0}
          </div>
          <DataTable
            data={worklog_taskList}
            columns={WORKLOG_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-worklog/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Label",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Label mapped: {label_label_Checked.size} of{" "}
            {label_label_Options?.length ?? 0}
          </div>
          {(label_label_Options ?? []).map((option) => (
            <div className="form-check" key={option.id}>
              <input
                type="checkbox"
                className="form-check-input"
                id={`label_label_${option.id}`}
                checked={label_label_Checked.has(option.id)}
                onChange={(e) =>
                  toggleMapChecked(set_label_label_Checked, option.id, e.target.checked)
                }
              />
              <label className="form-check-label" htmlFor={`label_label_${option.id}`}>
                {option.label}
              </label>
            </div>
          ))}
        </div>
      ),
    },

    {
      title: "Task",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Task mapped: {task_related_task_Checked.size} of{" "}
            {task_related_task_Options?.length ?? 0}
          </div>
          {(task_related_task_Options ?? []).map((option) => (
            <div className="form-check" key={option.id}>
              <input
                type="checkbox"
                className="form-check-input"
                id={`task_related_task_${option.id}`}
                checked={task_related_task_Checked.has(option.id)}
                onChange={(e) =>
                  toggleMapChecked(set_task_related_task_Checked, option.id, e.target.checked)
                }
              />
              <label className="form-check-label" htmlFor={`task_related_task_${option.id}`}>
                {option.label}
              </label>
            </div>
          ))}
        </div>
      ),
    },

    {
      title: "Task",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Task mapped: {task_task_Checked.size} of{" "}
            {task_task_Options?.length ?? 0}
          </div>
          {(task_task_Options ?? []).map((option) => (
            <div className="form-check" key={option.id}>
              <input
                type="checkbox"
                className="form-check-input"
                id={`task_task_${option.id}`}
                checked={task_task_Checked.has(option.id)}
                onChange={(e) =>
                  toggleMapChecked(set_task_task_Checked, option.id, e.target.checked)
                }
              />
              <label className="form-check-label" htmlFor={`task_task_${option.id}`}>
                {option.label}
              </label>
            </div>
          ))}
        </div>
      ),
    },

    {
      title: "Member",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Member mapped: {member_member_Checked.size} of{" "}
            {member_member_Options?.length ?? 0}
          </div>
          {(member_member_Options ?? []).map((option) => (
            <div className="form-check" key={option.id}>
              <input
                type="checkbox"
                className="form-check-input"
                id={`member_member_${option.id}`}
                checked={member_member_Checked.has(option.id)}
                onChange={(e) =>
                  toggleMapChecked(set_member_member_Checked, option.id, e.target.checked)
                }
              />
              <label className="form-check-label" htmlFor={`member_member_${option.id}`}>
                {option.label}
              </label>
            </div>
          ))}
        </div>
      ),
    },

  ];

  return (
    <>
      {id == null ? <h3>Create Task</h3> : <h3>Edit Task {rwkString}</h3>}

      <TabControl id="editTabs" tabs={editTabs} activeTab={activeTab} onTabChanged={setActiveTab} />

      <div className="mt-4">
        <h4>Related Records</h4>
        <TabControl id="childTabs" tabs={childTabs} activeTab={activeChildTab} onTabChanged={setActiveChildTab} />
      </div>
    </>
  );
}
