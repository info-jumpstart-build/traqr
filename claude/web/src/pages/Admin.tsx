// Schema-driven CRUD for the reference and supporting tables. One declarative
// column spec per table drives the list, the create/edit form and validation,
// so adding a table is a data change rather than a new screen.

import { useMemo, useState } from "react";
import { NavLink, useParams } from "react-router-dom";

import { useData, useStore } from "../data/store";
import { memberName } from "../data/selectors";
import type { Dataset, TableName } from "../data/types";
import { Icon } from "../ui/Icon";
import {
  Badge,
  Button,
  cx,
  EmptyState,
  Field,
  IconButton,
  Modal,
  Select,
  TextArea,
  TextInput,
} from "../ui/primitives";

type ColumnKind = "text" | "textarea" | "number" | "date" | "boolean" | "fk" | "color";

interface ColumnSpec {
  key: string;
  label: string;
  kind: ColumnKind;
  /** For kind === "fk": which table supplies the options. */
  fk?: TableName;
  required?: boolean;
  /** Hidden in the table listing but present on the form. */
  formOnly?: boolean;
  width?: string;
}

interface TableSpec {
  table: TableName;
  label: string;
  singular: string;
  description: string;
  group: "Reference data" | "Organisation" | "Project setup";
  columns: ColumnSpec[];
}

const SPECS: TableSpec[] = [
  {
    table: "task_status",
    label: "Statuses",
    singular: "status",
    description: "The columns issues move through on the board.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "priority",
    label: "Priorities",
    singular: "priority",
    description: "How urgent an issue is, lowest to highest.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "label",
    label: "Labels",
    singular: "label",
    description: "Free-form tags issues can be marked with.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "link_type",
    label: "Link types",
    singular: "link type",
    description: "The kinds of relationship one issue can have to another.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "role",
    label: "Roles",
    singular: "role",
    description: "What a team member does.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "project_status",
    label: "Project statuses",
    singular: "project status",
    description: "Lifecycle states a project can be in.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "epic_status",
    label: "Epic statuses",
    singular: "epic status",
    description: "Lifecycle states an epic can be in.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "sprint_status",
    label: "Sprint statuses",
    singular: "sprint status",
    description: "Lifecycle states a sprint can be in.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "board_type",
    label: "Board types",
    singular: "board type",
    description: "Scrum or Kanban board behaviour.",
    group: "Reference data",
    columns: [{ key: "name", label: "Name", kind: "text", required: true }],
  },
  {
    table: "team",
    label: "Teams",
    singular: "team",
    description: "Groups that own projects.",
    group: "Organisation",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "description", label: "Description", kind: "textarea" },
    ],
  },
  {
    table: "member",
    label: "Members",
    singular: "member",
    description: "People who can be assigned issues.",
    group: "Organisation",
    columns: [
      { key: "first_name", label: "First name", kind: "text", required: true, width: "w-32" },
      { key: "last_name", label: "Last name", kind: "text", required: true, width: "w-32" },
      { key: "email", label: "Email", kind: "text", required: true },
      { key: "team_id", label: "Team", kind: "fk", fk: "team", required: true },
      { key: "role_id", label: "Role", kind: "fk", fk: "role", required: true },
    ],
  },
  {
    table: "project",
    label: "Projects",
    singular: "project",
    description: "The top-level containers for issues.",
    group: "Organisation",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "team_id", label: "Team", kind: "fk", fk: "team", required: true },
      { key: "status_id", label: "Status", kind: "fk", fk: "project_status", required: true },
      { key: "start_date", label: "Start", kind: "date" },
      { key: "target_date", label: "Target", kind: "date" },
      { key: "description", label: "Description", kind: "textarea", formOnly: true },
    ],
  },
  {
    table: "component",
    label: "Components",
    singular: "component",
    description: "Areas of a project issues can be filed against.",
    group: "Project setup",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "project_id", label: "Project", kind: "fk", fk: "project", required: true },
      { key: "default_assignee_id", label: "Default assignee", kind: "fk", fk: "member" },
      { key: "description", label: "Description", kind: "textarea", formOnly: true },
    ],
  },
  {
    table: "version",
    label: "Versions",
    singular: "version",
    description: "Releases issues can be scheduled into.",
    group: "Project setup",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true, width: "w-32" },
      { key: "project_id", label: "Project", kind: "fk", fk: "project", required: true },
      { key: "release_date", label: "Release date", kind: "date" },
      { key: "released", label: "Released", kind: "boolean" },
      { key: "description", label: "Description", kind: "textarea", formOnly: true },
    ],
  },
  {
    table: "epic",
    label: "Epics",
    singular: "epic",
    description: "Large bodies of work spanning many issues.",
    group: "Project setup",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "project_id", label: "Project", kind: "fk", fk: "project", required: true },
      { key: "status_id", label: "Status", kind: "fk", fk: "epic_status", required: true },
      { key: "color", label: "Colour", kind: "color" },
      { key: "start_date", label: "Start", kind: "date" },
      { key: "target_date", label: "Target", kind: "date" },
      { key: "description", label: "Description", kind: "textarea", formOnly: true },
    ],
  },
  {
    table: "sprint",
    label: "Sprints",
    singular: "sprint",
    description: "Time-boxed iterations.",
    group: "Project setup",
    columns: [
      { key: "name", label: "Name", kind: "text", required: true },
      { key: "project_id", label: "Project", kind: "fk", fk: "project", required: true },
      { key: "status_id", label: "Status", kind: "fk", fk: "sprint_status", required: true },
      { key: "start_date", label: "Start", kind: "date" },
      { key: "end_date", label: "End", kind: "date" },
      { key: "goal", label: "Goal", kind: "textarea", formOnly: true },
    ],
  },
];

const GROUPS = ["Reference data", "Organisation", "Project setup"] as const;

export function AdminPage() {
  const { table } = useParams();
  const spec = SPECS.find((s) => s.table === table) ?? SPECS[0];

  return (
    <div className="flex h-full">
      {/* Settings nav */}
      <nav className="w-52 shrink-0 overflow-y-auto scroll-thin border-r border-line bg-surface p-2">
        <p className="px-2 py-2 text-sm font-semibold text-ink">Settings</p>
        {GROUPS.map((group) => (
          <div key={group} className="mb-3">
            <p className="px-2 pb-1 pt-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
              {group}
            </p>
            <div className="space-y-0.5">
              {SPECS.filter((s) => s.group === group).map((s) => (
                <NavLink
                  key={s.table}
                  to={`/admin/${s.table}`}
                  className={({ isActive }) =>
                    cx(
                      "block truncate rounded-md px-2 py-1.5 text-[13px] transition-colors",
                      isActive
                        ? "bg-accent/12 font-medium text-accent"
                        : "text-ink-muted hover:bg-surface-hover hover:text-ink",
                    )
                  }
                >
                  {s.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="min-w-0 flex-1 overflow-y-auto scroll-thin">
        <AdminTable key={spec.table} spec={spec} />
      </div>
    </div>
  );
}

// --- Table -----------------------------------------------------------------

type Row = { id: number } & Record<string, unknown>;

function AdminTable({ spec }: { spec: TableSpec }) {
  const data = useData();
  const { upsert, remove } = useStore();
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Row | null>(null);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const all = data[spec.table] as unknown as Row[];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((r) =>
      spec.columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q)),
    );
  }, [data, spec, query]);

  const listColumns = spec.columns.filter((c) => !c.formOnly);

  /** How many rows elsewhere point at this one -- delete is blocked if > 0. */
  function referenceCount(row: Row): number {
    let count = 0;
    for (const other of SPECS) {
      for (const col of other.columns) {
        if (col.kind === "fk" && col.fk === spec.table) {
          count += (data[other.table] as unknown as Row[]).filter(
            (r) => r[col.key] === row.id,
          ).length;
        }
      }
    }
    // Tasks reference several of these tables but have no admin spec.
    const taskFks: Partial<Record<TableName, string[]>> = {
      task_status: ["status_id"],
      priority: ["priority_id"],
      member: ["assigned_to"],
      epic: ["epic_id"],
      sprint: ["sprint_id"],
      component: ["component_id"],
      version: ["fix_version_id"],
      project: ["project_id"],
    };
    for (const key of taskFks[spec.table] ?? []) {
      count += data.task.filter((t) => (t as unknown as Row)[key] === row.id).length;
    }
    if (spec.table === "label") {
      count += data.task_label.filter((tl) => tl.label_id === row.id).length;
    }
    if (spec.table === "link_type") {
      count += data.task_link.filter((tl) => tl.link_type_id === row.id).length;
    }
    return count;
  }

  return (
    <div className="p-4">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-base font-semibold text-ink">{spec.label}</h1>
          <p className="mt-0.5 text-xs text-ink-muted">{spec.description}</p>
        </div>
        <div className="flex-1" />
        <div className="relative">
          <Icon
            name="search"
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-subtle"
          />
          <TextInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="h-8 w-48 !py-0 pl-8"
          />
        </div>
        <Button variant="primary" size="sm" icon="plus" onClick={() => setCreating(true)}>
          New {spec.singular}
        </Button>
      </header>

      {rows.length === 0 ? (
        <EmptyState
          icon="package"
          title={query ? "No matches" : `No ${spec.label.toLowerCase()} yet`}
          description={
            query ? `Nothing matches “${query}”.` : `Create the first ${spec.singular} to get started.`
          }
          action={
            !query && (
              <Button variant="primary" size="sm" icon="plus" onClick={() => setCreating(true)}>
                New {spec.singular}
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken/50">
                <th className="w-16 px-3 py-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                  ID
                </th>
                {listColumns.map((c) => (
                  <th
                    key={c.key}
                    className={cx(
                      "px-3 py-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle",
                      c.width,
                    )}
                  >
                    {c.label}
                  </th>
                ))}
                <th className="w-20 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="group border-b border-line last:border-b-0 transition-colors hover:bg-surface-hover"
                >
                  <td className="px-3 py-2 font-mono text-2xs text-ink-subtle">{row.id}</td>
                  {listColumns.map((c) => (
                    <td key={c.key} className="px-3 py-2 text-[13px] text-ink">
                      <CellValue column={c} value={row[c.key]} data={data} />
                    </td>
                  ))}
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <IconButton
                        icon="edit"
                        label="Edit"
                        size="sm"
                        onClick={() => setEditing(row)}
                      />
                      <IconButton
                        icon="trash"
                        label="Delete"
                        size="sm"
                        onClick={() => setConfirmDelete(row)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-2 px-1 text-2xs text-ink-subtle">
        {rows.length} {rows.length === 1 ? "row" : "rows"}
      </p>

      <RowForm
        spec={spec}
        open={creating || editing != null}
        row={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSave={(values) => {
          upsert(spec.table, values as never);
          setCreating(false);
          setEditing(null);
        }}
      />

      <Modal
        open={confirmDelete != null}
        onClose={() => setConfirmDelete(null)}
        title={`Delete ${spec.singular}?`}
        footer={
          <>
            <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button
              variant="danger"
              disabled={confirmDelete ? referenceCount(confirmDelete) > 0 : false}
              onClick={() => {
                if (confirmDelete) remove(spec.table, confirmDelete.id);
                setConfirmDelete(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        {confirmDelete && (
          <div className="space-y-2 text-sm text-ink-muted">
            <p>
              Delete <strong className="text-ink">{displayName(confirmDelete, spec)}</strong>? This
              cannot be undone.
            </p>
            {referenceCount(confirmDelete) > 0 && (
              <div className="flex items-start gap-2 rounded-md border border-warning/25 bg-warning/10 p-2.5 text-xs">
                <Icon name="alert" size={14} className="mt-0.5 shrink-0 text-warning" />
                <span>
                  {referenceCount(confirmDelete)} other{" "}
                  {referenceCount(confirmDelete) === 1 ? "record references" : "records reference"}{" "}
                  this row. Reassign them first to keep referential integrity intact.
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function displayName(row: Row, spec: TableSpec): string {
  if (typeof row.name === "string") return row.name;
  if (spec.table === "member") return `${row.first_name} ${row.last_name}`;
  return `#${row.id}`;
}

function CellValue({
  column,
  value,
  data,
}: {
  column: ColumnSpec;
  value: unknown;
  data: Dataset;
}) {
  if (value == null || value === "") return <span className="text-ink-subtle">—</span>;

  switch (column.kind) {
    case "boolean":
      return value ? <Badge tone="success">Yes</Badge> : <Badge>No</Badge>;
    case "color":
      return (
        <span className="flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm border border-line"
            style={{ backgroundColor: String(value) }}
          />
          <span className="font-mono text-2xs text-ink-muted">{String(value)}</span>
        </span>
      );
    case "fk": {
      const rows = (data[column.fk!] as unknown as Row[]) ?? [];
      const target = rows.find((r) => r.id === value);
      if (!target) return <span className="text-danger">missing #{String(value)}</span>;
      const name =
        column.fk === "member"
          ? memberName(target as never)
          : String(target.name ?? `#${target.id}`);
      return <span className="truncate">{name}</span>;
    }
    case "textarea":
      return <span className="line-clamp-1 text-ink-muted">{String(value)}</span>;
    default:
      return <span className="truncate">{String(value)}</span>;
  }
}

// --- Form ------------------------------------------------------------------

function RowForm({
  spec,
  open,
  row,
  onClose,
  onSave,
}: {
  spec: TableSpec;
  open: boolean;
  row: Row | null;
  onClose: () => void;
  onSave: (values: Record<string, unknown>) => void;
}) {
  const data = useData();
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [touched, setTouched] = useState(false);

  // Reset the draft whenever the dialog opens on a different row.
  const formKey = `${spec.table}:${row?.id ?? "new"}:${open}`;
  const [lastKey, setLastKey] = useState(formKey);
  if (formKey !== lastKey) {
    setLastKey(formKey);
    setValues(row ? { ...row } : defaultsFor(spec, data));
    setTouched(false);
  }

  const missing = spec.columns.filter(
    (c) => c.required && (values[c.key] == null || values[c.key] === ""),
  );

  function save() {
    setTouched(true);
    if (missing.length > 0) return;
    onSave(values);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={row ? `Edit ${spec.singular}` : `New ${spec.singular}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={missing.length > 0 && touched}>
            {row ? "Save changes" : "Create"}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {spec.columns.map((column) => {
          const invalid = touched && column.required && !values[column.key];
          return (
            <Field
              key={column.key}
              label={column.label + (column.required ? " *" : "")}
              className={invalid ? "[&_input]:border-danger [&_select]:border-danger" : undefined}
            >
              <FormControl
                column={column}
                value={values[column.key]}
                data={data}
                onChange={(v) => setValues((c) => ({ ...c, [column.key]: v }))}
              />
            </Field>
          );
        })}
        {touched && missing.length > 0 && (
          <p className="flex items-center gap-1.5 text-xs text-danger">
            <Icon name="alert" size={13} />
            {missing.map((m) => m.label).join(", ")} {missing.length === 1 ? "is" : "are"} required.
          </p>
        )}
      </div>
    </Modal>
  );
}

function defaultsFor(spec: TableSpec, data: Dataset): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const c of spec.columns) {
    if (c.kind === "boolean") out[c.key] = 0;
    else if (c.kind === "fk" && c.required) {
      const rows = (data[c.fk!] as unknown as Row[]) ?? [];
      out[c.key] = rows[0]?.id ?? null;
    } else if (c.kind === "color") out[c.key] = "#4c6ef5";
    else out[c.key] = "";
  }
  return out;
}

function FormControl({
  column,
  value,
  data,
  onChange,
}: {
  column: ColumnSpec;
  value: unknown;
  data: Dataset;
  onChange: (v: unknown) => void;
}) {
  switch (column.kind) {
    case "textarea":
      return (
        <TextArea
          rows={3}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <TextInput
          type="number"
          value={(value as number) ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        />
      );
    case "date":
      return (
        <TextInput
          type="date"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
        />
      );
    case "boolean":
      return (
        <Select value={value ? "1" : "0"} onChange={(e) => onChange(Number(e.target.value))}>
          <option value="0">No</option>
          <option value="1">Yes</option>
        </Select>
      );
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={(value as string) ?? "#4c6ef5"}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-12 cursor-pointer rounded border border-line bg-surface"
          />
          <TextInput
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="font-mono"
          />
        </div>
      );
    case "fk": {
      const rows = (data[column.fk!] as unknown as Row[]) ?? [];
      return (
        <Select
          value={(value as number) ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        >
          {!column.required && <option value="">None</option>}
          {rows.map((r) => (
            <option key={r.id} value={r.id}>
              {column.fk === "member" ? memberName(r as never) : String(r.name ?? `#${r.id}`)}
            </option>
          ))}
        </Select>
      );
    }
    default:
      return (
        <TextInput value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      );
  }
}
