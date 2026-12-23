// Domain types mirroring the traqr metadata model (traqr.csv). Field names
// match the API's snake_case JSON exactly, so a row from GET /api/task can be
// used as a Task without translation.

export interface AuditFields {
  is_active?: number;
  created_by?: string;
  last_updated?: string;
  last_updated_by?: string;
  txn_id?: number;
}

/** Lookup/enum tables: role, project_status, task_status, priority, label, ... */
export interface Lookup extends AuditFields {
  id: number;
  name: string;
}

export interface Team extends AuditFields {
  id: number;
  name: string;
  description?: string | null;
}

export interface Member extends AuditFields {
  id: number;
  team_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role_id: number;
}

export interface Project extends AuditFields {
  id: number;
  team_id: number;
  name: string;
  description?: string | null;
  status_id: number;
  start_date?: string | null;
  target_date?: string | null;
}

export interface Component extends AuditFields {
  id: number;
  project_id: number;
  name: string;
  description?: string | null;
  default_assignee_id?: number | null;
}

export interface Version extends AuditFields {
  id: number;
  project_id: number;
  name: string;
  description?: string | null;
  release_date?: string | null;
  released: number;
}

export interface Epic extends AuditFields {
  id: number;
  project_id: number;
  name: string;
  description?: string | null;
  status_id: number;
  color?: string | null;
  start_date?: string | null;
  target_date?: string | null;
}

export interface Sprint extends AuditFields {
  id: number;
  project_id: number;
  name: string;
  goal?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status_id: number;
}

export interface Board extends AuditFields {
  id: number;
  project_id: number;
  name: string;
  type_id: number;
}

export interface Task extends AuditFields {
  id: number;
  project_id: number;
  title: string;
  description?: string | null;
  status_id: number;
  priority_id: number;
  assigned_to?: number | null;
  due_date?: string | null;
  estimate_hours?: number | null;
  epic_id?: number | null;
  sprint_id?: number | null;
  parent_task_id?: number | null;
  component_id?: number | null;
  fix_version_id?: number | null;
  /** Client-side ordering within a board column / backlog. Not persisted. */
  rank?: number;
}

export interface TaskLabel extends AuditFields {
  id: number;
  task_id: number;
  label_id: number;
}

export interface TaskLink extends AuditFields {
  id: number;
  task_id: number;
  related_task_id: number;
  link_type_id: number;
}

export interface TaskWatcher extends AuditFields {
  id: number;
  task_id: number;
  member_id: number;
}

export interface Comment extends AuditFields {
  id: number;
  task_id: number;
  author_id: number;
  body: string;
}

export interface Attachment extends AuditFields {
  id: number;
  task_id: number;
  file_name: string;
  file_url: string;
  uploaded_by?: number | null;
  file_size?: number | null;
}

export interface Worklog extends AuditFields {
  id: number;
  task_id: number;
  member_id: number;
  work_date: string;
  hours_spent: number;
  description?: string | null;
}

/** The complete in-memory dataset the UI renders from. */
export interface Dataset {
  role: Lookup[];
  project_status: Lookup[];
  epic_status: Lookup[];
  sprint_status: Lookup[];
  board_type: Lookup[];
  task_status: Lookup[];
  priority: Lookup[];
  label: Lookup[];
  link_type: Lookup[];

  team: Team[];
  member: Member[];
  project: Project[];
  component: Component[];
  version: Version[];
  epic: Epic[];
  sprint: Sprint[];
  board: Board[];
  task: Task[];
  task_label: TaskLabel[];
  task_link: TaskLink[];
  task_watcher: TaskWatcher[];
  comment: Comment[];
  attachment: Attachment[];
  worklog: Worklog[];
}

export type TableName = keyof Dataset;

/** Every table, in referential-integrity order (parents before children). */
export const TABLE_ORDER: TableName[] = [
  "role",
  "project_status",
  "epic_status",
  "sprint_status",
  "board_type",
  "task_status",
  "priority",
  "label",
  "link_type",
  "team",
  "member",
  "project",
  "component",
  "version",
  "epic",
  "sprint",
  "board",
  "task",
  "task_label",
  "task_link",
  "task_watcher",
  "comment",
  "attachment",
  "worklog",
];

/**
 * Maps a table name to the API's domain-object segment (lowercase, no
 * underscores) -- e.g. task_status -> /api/taskstatus.
 */
export function apiVar(table: TableName): string {
  return table.replace(/_/g, "");
}

// --- Well-known lookup ids -------------------------------------------------
// The reference data (usr/data/ref) is fixed, so the UI can rely on these
// for semantics like "which column is Done" without a name lookup at runtime.

export const TaskStatusId = {
  ToDo: 100,
  InProgress: 101,
  InReview: 102,
  Blocked: 103,
  Done: 104,
} as const;

export const PriorityId = {
  Lowest: 100,
  Low: 101,
  Medium: 102,
  High: 103,
  Highest: 104,
} as const;

export const SprintStatusId = {
  Planned: 100,
  Active: 101,
  Completed: 102,
} as const;

export const EpicStatusId = {
  Backlog: 100,
  InProgress: 101,
  Done: 102,
} as const;

export const ProjectStatusId = {
  Planning: 100,
  Active: 101,
  OnHold: 102,
  Completed: 103,
  Cancelled: 104,
} as const;

/** Board column order, left to right. */
export const STATUS_COLUMNS: number[] = [
  TaskStatusId.ToDo,
  TaskStatusId.InProgress,
  TaskStatusId.InReview,
  TaskStatusId.Blocked,
  TaskStatusId.Done,
];
