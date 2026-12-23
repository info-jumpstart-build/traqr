// Derived reads over the Dataset. Kept as plain functions (not hooks) so they
// can be composed inside useMemo at the call site without hook-order concerns.

import {
  EpicStatusId,
  SprintStatusId,
  TaskStatusId,
  type Dataset,
  type Epic,
  type Member,
  type Task,
} from "./types";

export function indexById<T extends { id: number }>(rows: T[]): Map<number, T> {
  return new Map(rows.map((r) => [r.id, r]));
}

export function lookupName(rows: { id: number; name: string }[], id: number | null | undefined) {
  if (id == null) return null;
  return rows.find((r) => r.id === id)?.name ?? null;
}

export function memberName(member: Member | undefined | null): string {
  return member ? `${member.first_name} ${member.last_name}` : "Unassigned";
}

export function memberInitials(member: Member | undefined | null): string {
  if (!member) return "?";
  return `${member.first_name[0] ?? ""}${member.last_name[0] ?? ""}`.toUpperCase();
}

export function tasksForProject(data: Dataset, projectId: number | null): Task[] {
  if (projectId == null) return data.task;
  return data.task.filter((t) => t.project_id === projectId);
}

export function labelsForTask(data: Dataset, taskId: number) {
  const ids = new Set(data.task_label.filter((tl) => tl.task_id === taskId).map((tl) => tl.label_id));
  return data.label.filter((l) => ids.has(l.id));
}

export function watchersForTask(data: Dataset, taskId: number) {
  const ids = new Set(
    data.task_watcher.filter((w) => w.task_id === taskId).map((w) => w.member_id),
  );
  return data.member.filter((m) => ids.has(m.id));
}

export function commentsForTask(data: Dataset, taskId: number) {
  return data.comment.filter((c) => c.task_id === taskId);
}

export function attachmentsForTask(data: Dataset, taskId: number) {
  return data.attachment.filter((a) => a.task_id === taskId);
}

export function worklogsForTask(data: Dataset, taskId: number) {
  return data.worklog
    .filter((w) => w.task_id === taskId)
    .slice()
    .sort((a, b) => a.work_date.localeCompare(b.work_date));
}

export function subtasksOf(data: Dataset, taskId: number): Task[] {
  return data.task.filter((t) => t.parent_task_id === taskId);
}

export interface ResolvedLink {
  id: number;
  typeName: string;
  task: Task;
  /** True when this task is the source of the link rather than the target. */
  outgoing: boolean;
}

export function linksForTask(data: Dataset, taskId: number): ResolvedLink[] {
  const byId = indexById(data.task);
  const types = indexById(data.link_type);
  const out: ResolvedLink[] = [];

  for (const link of data.task_link) {
    if (link.task_id === taskId) {
      const other = byId.get(link.related_task_id);
      if (other) {
        out.push({
          id: link.id,
          typeName: types.get(link.link_type_id)?.name ?? "Relates To",
          task: other,
          outgoing: true,
        });
      }
    } else if (link.related_task_id === taskId) {
      const other = byId.get(link.task_id);
      if (other) {
        out.push({
          id: link.id,
          typeName: inverseLinkName(types.get(link.link_type_id)?.name ?? "Relates To"),
          task: other,
          outgoing: false,
        });
      }
    }
  }
  return out;
}

function inverseLinkName(name: string): string {
  switch (name) {
    case "Blocks":
      return "Is Blocked By";
    case "Is Blocked By":
      return "Blocks";
    case "Duplicates":
      return "Is Duplicated By";
    case "Is Duplicated By":
      return "Duplicates";
    default:
      return name;
  }
}

export function isDone(task: Task): boolean {
  return task.status_id === TaskStatusId.Done;
}

export interface Progress {
  total: number;
  done: number;
  pct: number;
}

export function progressOf(tasks: Task[]): Progress {
  const total = tasks.length;
  const done = tasks.filter(isDone).length;
  return { total, done, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function epicProgress(data: Dataset, epic: Epic): Progress {
  return progressOf(data.task.filter((t) => t.epic_id === epic.id));
}

export function activeSprint(data: Dataset, projectId: number) {
  return data.sprint.find(
    (s) => s.project_id === projectId && s.status_id === SprintStatusId.Active,
  );
}

export function openEpics(data: Dataset, projectId: number) {
  return data.epic.filter(
    (e) => e.project_id === projectId && e.status_id !== EpicStatusId.Done,
  );
}

export function hoursLogged(data: Dataset, taskId: number): number {
  return data.worklog
    .filter((w) => w.task_id === taskId)
    .reduce((sum, w) => sum + Number(w.hours_spent ?? 0), 0);
}

/** A stable, readable key like "CORE-104" for a task. */
export function taskKey(data: Dataset, task: Task): string {
  const project = data.project.find((p) => p.id === task.project_id);
  return `${projectPrefix(project?.name ?? "TSK")}-${task.id}`;
}

export function projectPrefix(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0] + (words[2]?.[0] ?? "")).toUpperCase();
  }
  return name.slice(0, 3).toUpperCase();
}

/** Free-text search across tasks; matches title, description and key. */
export function searchTasks(data: Dataset, query: string, limit = 20): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { task: Task; score: number }[] = [];

  for (const task of data.task) {
    const key = taskKey(data, task).toLowerCase();
    const title = task.title.toLowerCase();
    let score = 0;
    if (key === q) score = 100;
    else if (title.startsWith(q)) score = 80;
    else if (title.includes(q)) score = 60;
    else if (key.includes(q)) score = 50;
    else if ((task.description ?? "").toLowerCase().includes(q)) score = 20;
    if (score > 0) scored.push({ task, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.task.id - b.task.id)
    .slice(0, limit)
    .map((s) => s.task);
}

// --- Dates -----------------------------------------------------------------

export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value.length <= 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value: string | null | undefined): string {
  const d = parseDate(value);
  if (!d) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatShortDate(value: string | null | undefined): string {
  const d = parseDate(value);
  if (!d) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** "today", "in 3 days", "2 days ago" -- for due dates. */
export function relativeDay(value: string | null | undefined): string | null {
  const d = parseDate(value);
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((d.getTime() - today.getTime()) / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  if (days > 0) return `in ${days} days`;
  return `${Math.abs(days)} days ago`;
}

export function isOverdue(task: Task): boolean {
  if (isDone(task) || !task.due_date) return false;
  const d = parseDate(task.due_date);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() < today.getTime();
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 && unit > 0 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}
