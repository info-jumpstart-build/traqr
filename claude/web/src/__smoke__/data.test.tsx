// Asserts the seed data and selectors agree with what the screens claim.
import { createMockDataset } from "../data/mockData";
import {
  linksForTask,
  progressOf,
  searchTasks,
  subtasksOf,
  taskKey,
  hoursLogged,
} from "../data/selectors";
import { STATUS_COLUMNS, TABLE_ORDER, type Dataset } from "../data/types";

const data: Dataset = createMockDataset();
let failed = 0;

function check(name: string, condition: boolean, detail = "") {
  if (condition) {
    console.log(`PASS ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL ${name} ${detail}`);
  }
}

// Every table is populated.
for (const table of TABLE_ORDER) {
  check(`${table} has rows`, data[table].length > 0, `(${data[table].length})`);
}

// Ids all start at 100 or above, as the import files require.
const lowIds = TABLE_ORDER.flatMap((t) =>
  (data[t] as { id: number }[]).filter((r) => r.id < 100).map((r) => `${t}#${r.id}`),
);
check("all ids >= 100", lowIds.length === 0, lowIds.join(", "));

// Referential integrity across every foreign key the UI relies on.
const ids = (t: keyof Dataset) => new Set((data[t] as { id: number }[]).map((r) => r.id));
const fks: [keyof Dataset, string, keyof Dataset][] = [
  ["member", "team_id", "team"],
  ["member", "role_id", "role"],
  ["project", "team_id", "team"],
  ["project", "status_id", "project_status"],
  ["component", "project_id", "project"],
  ["component", "default_assignee_id", "member"],
  ["version", "project_id", "project"],
  ["epic", "project_id", "project"],
  ["epic", "status_id", "epic_status"],
  ["sprint", "project_id", "project"],
  ["sprint", "status_id", "sprint_status"],
  ["board", "project_id", "project"],
  ["board", "type_id", "board_type"],
  ["task", "project_id", "project"],
  ["task", "status_id", "task_status"],
  ["task", "priority_id", "priority"],
  ["task", "assigned_to", "member"],
  ["task", "epic_id", "epic"],
  ["task", "sprint_id", "sprint"],
  ["task", "parent_task_id", "task"],
  ["task", "component_id", "component"],
  ["task", "fix_version_id", "version"],
  ["task_label", "task_id", "task"],
  ["task_label", "label_id", "label"],
  ["task_link", "task_id", "task"],
  ["task_link", "related_task_id", "task"],
  ["task_link", "link_type_id", "link_type"],
  ["task_watcher", "task_id", "task"],
  ["task_watcher", "member_id", "member"],
  ["comment", "task_id", "task"],
  ["comment", "author_id", "member"],
  ["attachment", "task_id", "task"],
  ["attachment", "uploaded_by", "member"],
  ["worklog", "task_id", "task"],
  ["worklog", "member_id", "member"],
];
const broken: string[] = [];
for (const [table, col, target] of fks) {
  const valid = ids(target);
  for (const row of data[table] as unknown as Record<string, unknown>[]) {
    const v = row[col];
    if (v != null && !valid.has(v as number)) broken.push(`${table}.${col}=${v}`);
  }
}
check("all foreign keys resolve", broken.length === 0, broken.slice(0, 5).join(", "));

// Every task status maps to a board column, or cards would vanish.
const orphanStatus = data.task.filter((t) => !STATUS_COLUMNS.includes(t.status_id));
check("every task lands in a board column", orphanStatus.length === 0);

// Selectors behave.
check("task keys look like PREFIX-ID", /^[A-Z]{2,3}-\d+$/.test(taskKey(data, data.task[0])));
check("search finds a known issue", searchTasks(data, "OAuth2").length > 0);
check("subtasks resolve", subtasksOf(data, 100).length === 2, `task 100 should have 2 subtasks, got ${subtasksOf(data, 100).length}`);
check("links resolve both directions", linksForTask(data, 116).length >= 2);
check("worklog hours sum", hoursLogged(data, 100) === 7.5, `got ${hoursLogged(data, 100)}`);

const p = progressOf(data.task.filter((t) => t.project_id === 100));
check("progress computes", p.total > 0 && p.pct >= 0 && p.pct <= 100, JSON.stringify(p));

// No duplicate ids within a table.
for (const table of TABLE_ORDER) {
  const rowIds = (data[table] as { id: number }[]).map((r) => r.id);
  check(`${table} ids unique`, new Set(rowIds).size === rowIds.length);
}

console.log(failed === 0 ? "\nAll data assertions passed." : `\n${failed} assertion(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
