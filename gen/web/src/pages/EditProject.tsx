import { useEffect, useMemo, useState, type FormEventHandler, type ReactNode } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useApiClient } from "../api/apiClient";
import DataTable, { type DataTableColumn } from "../components/DataTable";
import TabControl, { type TabItem } from "../components/TabControl";
import "../styles/editForm.css";

// Raw shape sent/received by GET|POST|PUT /api/project[/{id}] -- matches
// the Project domain class generated for the dotnet/rust servers (every
// attribute, unlike the *View interface the list page works with).
export interface Project {
  id: number;
  team_id: number;
  name: string;
  description: string;
  status_id: number;
  start_date: string;
  target_date: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// History rows are the same shape as the live record (see
// shared/dotnet/domain/template.generated.cs.cshtml's "ProjectHistory : Project").
export type ProjectHistory = Project;


// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Component" child relationship(s) below.
interface ComponentRow {
  id: number;
  project_id: number;
  name: string;
  description: string;
  default_assignee_id: number;
  default_assignee_team_id: number;
  default_assignee_first_name: string;
  default_assignee_last_name: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Version" child relationship(s) below.
interface VersionRow {
  id: number;
  project_id: number;
  name: string;
  description: string;
  release_date: string;
  released: boolean;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Epic" child relationship(s) below.
interface EpicRow {
  id: number;
  project_id: number;
  name: string;
  description: string;
  status_id: number;
  status_name: string;
  color: string;
  start_date: string;
  target_date: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Sprint" child relationship(s) below.
interface SprintRow {
  id: number;
  project_id: number;
  name: string;
  goal: string;
  start_date: string;
  end_date: string;
  status_id: number;
  status_name: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Board" child relationship(s) below.
interface BoardRow {
  id: number;
  project_id: number;
  name: string;
  type_id: number;
  type_name: string;
  is_active: number;
  created_by: string;
  last_updated: string;
  last_updated_by: string;
  txn_id: number;
}

// Raw shape returned by GET /api/project/{id}/{child}_{role} for the
// "Task" child relationship(s) below.
interface TaskRow {
  id: number;
  project_id: number;
  title: string;
  description: string;
  status_id: number;
  status_name: string;
  priority_id: number;
  priority_name: string;
  assigned_to: number;
  due_date: string;
  estimate_hours: number;
  epic_id: number;
  epic_project_id: number;
  epic_name: string;
  sprint_id: number;
  sprint_project_id: number;
  sprint_name: string;
  parent_task_id: number;
  parent_task_project_id: number;
  parent_task_title: string;
  component_id: number;
  component_project_id: number;
  component_name: string;
  fix_version_id: number;
  fix_version_project_id: number;
  fix_version_name: string;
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


interface FormField {
  key: string;
  label: string;
  kind: "string" | "number" | "boolean" | "date" | "enum";
  fkVar: string;
  isGlobal: boolean;
  isId: boolean;
}

const FORM_FIELDS: FormField[] = [
  { key: "id", label: "Project ID", kind: "number", fkVar: "", isGlobal: false, isId: true },
  { key: "team_id", label: "Team", kind: "enum", fkVar: "team", isGlobal: false, isId: false },
  { key: "name", label: "Name", kind: "string", fkVar: "", isGlobal: false, isId: false },
  { key: "description", label: "Description", kind: "string", fkVar: "", isGlobal: false, isId: false },
  { key: "status_id", label: "Status", kind: "enum", fkVar: "projectstatus", isGlobal: false, isId: false },
  { key: "start_date", label: "Start Date", kind: "date", fkVar: "", isGlobal: false, isId: false },
  { key: "target_date", label: "Target Date", kind: "date", fkVar: "", isGlobal: false, isId: false },
  { key: "is_active", label: "Active", kind: "number", fkVar: "", isGlobal: true, isId: false },
  { key: "created_by", label: "Created By", kind: "string", fkVar: "", isGlobal: true, isId: false },
  { key: "last_updated", label: "Last Updated", kind: "date", fkVar: "", isGlobal: true, isId: false },
  { key: "last_updated_by", label: "Last Updated By", kind: "string", fkVar: "", isGlobal: true, isId: false },
  { key: "txn_id", label: "Txn Id", kind: "number", fkVar: "", isGlobal: true, isId: false },
];

const OWN_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Project ID" },
  { key: "name", label: "Name" },
  { key: "description", label: "Description" },
  { key: "start_date", label: "Start Date" },
  { key: "target_date", label: "Target Date" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];


const COMPONENT_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Component ID" },
  { key: "name", label: "Name" },
  { key: "description", label: "Description" },
  { key: "default_assignee_team_id", label: "Default Assignee Team" },
  { key: "default_assignee_first_name", label: "Default Assignee First Name" },
  { key: "default_assignee_last_name", label: "Default Assignee Last Name" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const VERSION_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Version ID" },
  { key: "name", label: "Name" },
  { key: "description", label: "Description" },
  { key: "release_date", label: "Release Date" },
  { key: "released", label: "Released" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const EPIC_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Epic ID" },
  { key: "name", label: "Name" },
  { key: "description", label: "Description" },
  { key: "status_name", label: "Status" },
  { key: "color", label: "Color" },
  { key: "start_date", label: "Start Date" },
  { key: "target_date", label: "Target Date" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const SPRINT_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Sprint ID" },
  { key: "name", label: "Name" },
  { key: "goal", label: "Goal" },
  { key: "start_date", label: "Start Date" },
  { key: "end_date", label: "End Date" },
  { key: "status_name", label: "Status" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const BOARD_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Board ID" },
  { key: "name", label: "Name" },
  { key: "type_name", label: "Type" },
  { key: "is_active", label: "Active" },
  { key: "created_by", label: "Created By" },
  { key: "last_updated", label: "Last Updated" },
  { key: "last_updated_by", label: "Last Updated By" },
];

const TASK_COLUMNS: DataTableColumn[] = [
  { key: "id", label: "Task ID" },
  { key: "title", label: "Title" },
  { key: "description", label: "Description" },
  { key: "status_name", label: "Status" },
  { key: "priority_name", label: "Priority" },
  { key: "assigned_to", label: "Assigned To" },
  { key: "due_date", label: "Due Date" },
  { key: "estimate_hours", label: "Estimate (hrs)" },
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

function createEmptyProject(): Project {
  // Plain index-signature object type here (rather than a generic
  // Record-of-string-to-unknown type) -- RazorLight's markup parser can
  // mistake a bare generic type argument for the start of an HTML/JSX tag
  // when it appears in markup mode, so every such generic in this file is
  // written to avoid a bare angle bracket following an identifier.
  const obj: { [key: string]: unknown } = {};
  for (const field of FORM_FIELDS) {
    obj[field.key] = defaultValueForKind(field.kind);
  }
  return obj as unknown as Project;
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

export default function EditProject() {
  const api = useApiClient();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const id = params.id ? Number(params.id) : null;

  const returnUrl = useMemo(() => new URLSearchParams(location.search).get("returnUrl"), [location.search]);

  const [formData, setFormData] = useState<Project>(() => createEmptyProject());
  const [historyList, setHistoryList] = useState<ProjectHistory[] | null>(null);
  const [enumOptions, setEnumOptions] = useState({} as { [key: string]: EnumOption[] });
  const [activeTab, setActiveTab] = useState(0);
  const [activeChildTab, setActiveChildTab] = useState(0);
  const [component_projectList, set_component_projectList] = useState<ComponentRow[] | null>(null);
  const [version_projectList, set_version_projectList] = useState<VersionRow[] | null>(null);
  const [epic_projectList, set_epic_projectList] = useState<EpicRow[] | null>(null);
  const [sprint_projectList, set_sprint_projectList] = useState<SprintRow[] | null>(null);
  const [board_projectList, set_board_projectList] = useState<BoardRow[] | null>(null);
  const [task_projectList, set_task_projectList] = useState<TaskRow[] | null>(null);

  // Loads the record (plus history/children) when editing an existing row;
  // resets to a blank record when navigating to the "create" route.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (id == null) {
        setFormData(createEmptyProject());
        setHistoryList(null);
        return;
      }

      try {
        const record = await api.get<Project>(`/api/project/${id}`);
        if (!cancelled) setFormData(record);
      } catch (err) {
        console.error("EditProject: error loading record", err);
      }

      try {
        const history = await api.get<ProjectHistory[]>(`/api/project/${id}/history`);
        if (!cancelled) setHistoryList(history);
      } catch (err) {
        console.error("EditProject: error loading history", err);
        if (!cancelled) setHistoryList([]);
      }

      try {
        const component_project = await api.get<ComponentRow[]>(
          `/api/project/${id}/component_project`,
        );
        if (!cancelled) set_component_projectList(component_project);
      } catch (err) {
        console.error("EditProject: error loading component_project", err);
        if (!cancelled) set_component_projectList([]);
      }

      try {
        const version_project = await api.get<VersionRow[]>(
          `/api/project/${id}/version_project`,
        );
        if (!cancelled) set_version_projectList(version_project);
      } catch (err) {
        console.error("EditProject: error loading version_project", err);
        if (!cancelled) set_version_projectList([]);
      }

      try {
        const epic_project = await api.get<EpicRow[]>(
          `/api/project/${id}/epic_project`,
        );
        if (!cancelled) set_epic_projectList(epic_project);
      } catch (err) {
        console.error("EditProject: error loading epic_project", err);
        if (!cancelled) set_epic_projectList([]);
      }

      try {
        const sprint_project = await api.get<SprintRow[]>(
          `/api/project/${id}/sprint_project`,
        );
        if (!cancelled) set_sprint_projectList(sprint_project);
      } catch (err) {
        console.error("EditProject: error loading sprint_project", err);
        if (!cancelled) set_sprint_projectList([]);
      }

      try {
        const board_project = await api.get<BoardRow[]>(
          `/api/project/${id}/board_project`,
        );
        if (!cancelled) set_board_projectList(board_project);
      } catch (err) {
        console.error("EditProject: error loading board_project", err);
        if (!cancelled) set_board_projectList([]);
      }

      try {
        const task_project = await api.get<TaskRow[]>(
          `/api/project/${id}/task_project`,
        );
        if (!cancelled) set_task_projectList(task_project);
      } catch (err) {
        console.error("EditProject: error loading task_project", err);
        if (!cancelled) set_task_projectList([]);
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
      .catch((err) => console.error("EditProject: error loading enum options", err));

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
        await api.post<Project>("/api/project", formData);
      } else {
        await api.put<Project>(`/api/project/${id}`, formData);

        // Apply every map-relationship checklist alongside the object save --
        // only meaningful for an existing record, since a brand-new record
        // has no checklist to have edited yet (mirrors the Delete button
        // above, and the child-relationship tabs, which are likewise only
        // loaded once id is known).
      }
    } catch (err) {
      console.error("EditProject: error saving project", err);
    }
    navigate(returnUrl ?? "/project");
  };

  function handleCancel() {
    navigate(returnUrl ?? "/project");
  }

  // Soft delete -- DELETE /api/project/{id} sets is_active=0 server-side
  // (see ProjectLogic.delete() / server/dotnet/api/template.api.generated.cs.cshtml's
  // Delete action), it doesn't remove the row. Only meaningful for an
  // existing record, so the button below is hidden while creating a new one.
  async function handleDelete() {
    if (id == null) return;
    // window.confirm here (rather than a custom modal) matches the plain
    // browser confirm() the Blazor Edit page uses via JS interop below --
    // keeps both clients' delete confirmation behavior identical.
    if (!window.confirm(`Delete this Project? This cannot be undone.`)) return;
    try {
      await api.del(`/api/project/${id}`);
    } catch (err) {
      console.error("EditProject: error deleting project", err);
      return;
    }
    navigate(returnUrl ?? "/project");
  }

  const rwkString = [formData.name]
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
      title: "Component",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {component_projectList?.length ?? 0}
          </div>
          <DataTable
            data={component_projectList}
            columns={COMPONENT_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-component/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Version",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {version_projectList?.length ?? 0}
          </div>
          <DataTable
            data={version_projectList}
            columns={VERSION_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-version/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Epic",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {epic_projectList?.length ?? 0}
          </div>
          <DataTable
            data={epic_projectList}
            columns={EPIC_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-epic/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Sprint",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {sprint_projectList?.length ?? 0}
          </div>
          <DataTable
            data={sprint_projectList}
            columns={SPRINT_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-sprint/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Board",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {board_projectList?.length ?? 0}
          </div>
          <DataTable
            data={board_projectList}
            columns={BOARD_COLUMNS}
            showActions={false}
            showAddButton={false}
            onEdit={(item) => {
              const childReturnUrl = encodeURIComponent(location.pathname);
              navigate(`/edit-board/${item.id}?returnUrl=${childReturnUrl}`);
            }}
          />
        </div>
      ),
    },

    {
      title: "Task",
      content: (
        <div className="mt-3">
          <div className="alert alert-info">
            Project records: {task_projectList?.length ?? 0}
          </div>
          <DataTable
            data={task_projectList}
            columns={TASK_COLUMNS}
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

  ];

  return (
    <>
      {id == null ? <h3>Create Project</h3> : <h3>Edit Project {rwkString}</h3>}

      <TabControl id="editTabs" tabs={editTabs} activeTab={activeTab} onTabChanged={setActiveTab} />

      <div className="mt-4">
        <h4>Related Records</h4>
        <TabControl id="childTabs" tabs={childTabs} activeTab={activeChildTab} onTabChanged={setActiveChildTab} />
      </div>
    </>
  );
}
