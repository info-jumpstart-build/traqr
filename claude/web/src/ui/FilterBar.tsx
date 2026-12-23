// Shared filtering across Board and Backlog, so a filter set means the same
// thing on every screen.

import { useMemo, useState } from "react";

import { useData } from "../data/store";
import { labelsForTask, memberName } from "../data/selectors";
import type { Dataset, Task } from "../data/types";
import { Icon } from "./Icon";
import { Badge, Button, Checkbox, cx, Menu, MenuLabel, MenuSeparator, TextInput } from "./primitives";
import { MemberAvatar, priorityStyle } from "./domain";

export interface Filters {
  text: string;
  assignees: number[];
  labels: number[];
  epics: number[];
  priorities: number[];
  /** null = every sprint; a number restricts to one sprint. */
  sprintId: number | null;
}

export const EMPTY_FILTERS: Filters = {
  text: "",
  assignees: [],
  labels: [],
  epics: [],
  priorities: [],
  sprintId: null,
};

export function useFilters(initial: Partial<Filters> = {}) {
  return useState<Filters>({ ...EMPTY_FILTERS, ...initial });
}

export function applyFilters(data: Dataset, tasks: Task[], filters: Filters): Task[] {
  const q = filters.text.trim().toLowerCase();

  return tasks.filter((task) => {
    if (q && !task.title.toLowerCase().includes(q) && !String(task.id).includes(q)) return false;
    if (filters.assignees.length > 0) {
      // -1 is the sentinel for "Unassigned".
      const key = task.assigned_to ?? -1;
      if (!filters.assignees.includes(key)) return false;
    }
    if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority_id)) return false;
    if (filters.epics.length > 0 && !filters.epics.includes(task.epic_id ?? -1)) return false;
    if (filters.sprintId != null && task.sprint_id !== filters.sprintId) return false;
    if (filters.labels.length > 0) {
      const ids = labelsForTask(data, task.id).map((l) => l.id);
      if (!ids.some((id) => filters.labels.includes(id))) return false;
    }
    return true;
  });
}

export function countActiveFilters(f: Filters): number {
  return (
    f.assignees.length +
    f.labels.length +
    f.epics.length +
    f.priorities.length +
    (f.sprintId != null ? 1 : 0)
  );
}

function toggle(list: number[], value: number): number[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function FilterBar({
  filters,
  onChange,
  projectId,
  trailing,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  projectId: number | null;
  trailing?: React.ReactNode;
}) {
  const data = useData();
  const active = countActiveFilters(filters);

  const members = useMemo(() => {
    const project = data.project.find((p) => p.id === projectId);
    // Members of the project's own team first -- they're the likely assignees.
    return data.member
      .slice()
      .sort((a, b) =>
        a.team_id === project?.team_id && b.team_id !== project?.team_id
          ? -1
          : b.team_id === project?.team_id && a.team_id !== project?.team_id
            ? 1
            : a.first_name.localeCompare(b.first_name),
      );
  }, [data.member, data.project, projectId]);

  const epics = useMemo(
    () => data.epic.filter((e) => projectId == null || e.project_id === projectId),
    [data.epic, projectId],
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Icon
          name="search"
          size={14}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-subtle"
        />
        <TextInput
          value={filters.text}
          onChange={(e) => onChange({ ...filters, text: e.target.value })}
          placeholder="Filter issues…"
          className="h-8 w-52 !py-0 pl-8"
        />
      </div>

      {/* Assignee */}
      <Menu
        width="w-60"
        trigger={({ open, toggle: t }) => (
          <FilterButton open={open} onClick={t} count={filters.assignees.length} icon="user">
            Assignee
          </FilterButton>
        )}
      >
        <MenuLabel>Assignee</MenuLabel>
        <Checkbox
          checked={filters.assignees.includes(-1)}
          onChange={() => onChange({ ...filters, assignees: toggle(filters.assignees, -1) })}
          label={<span className="text-ink-muted">Unassigned</span>}
        />
        <MenuSeparator />
        {members.map((m) => (
          <Checkbox
            key={m.id}
            checked={filters.assignees.includes(m.id)}
            onChange={() => onChange({ ...filters, assignees: toggle(filters.assignees, m.id) })}
            label={
              <span className="flex items-center gap-2">
                <MemberAvatar member={m} size="xs" />
                {memberName(m)}
              </span>
            }
          />
        ))}
      </Menu>

      {/* Epic */}
      <Menu
        width="w-64"
        trigger={({ open, toggle: t }) => (
          <FilterButton open={open} onClick={t} count={filters.epics.length} icon="layers">
            Epic
          </FilterButton>
        )}
      >
        <MenuLabel>Epic</MenuLabel>
        <Checkbox
          checked={filters.epics.includes(-1)}
          onChange={() => onChange({ ...filters, epics: toggle(filters.epics, -1) })}
          label={<span className="text-ink-muted">No epic</span>}
        />
        <MenuSeparator />
        {epics.map((e) => (
          <Checkbox
            key={e.id}
            checked={filters.epics.includes(e.id)}
            onChange={() => onChange({ ...filters, epics: toggle(filters.epics, e.id) })}
            label={
              <span className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-sm"
                  style={{ backgroundColor: e.color ?? "#6b7280" }}
                />
                <span className="truncate">{e.name}</span>
              </span>
            }
          />
        ))}
      </Menu>

      {/* Label */}
      <Menu
        width="w-52"
        trigger={({ open, toggle: t }) => (
          <FilterButton open={open} onClick={t} count={filters.labels.length} icon="tag">
            Label
          </FilterButton>
        )}
      >
        <MenuLabel>Label</MenuLabel>
        {data.label.map((l) => (
          <Checkbox
            key={l.id}
            checked={filters.labels.includes(l.id)}
            onChange={() => onChange({ ...filters, labels: toggle(filters.labels, l.id) })}
            label={l.name}
          />
        ))}
      </Menu>

      {/* Priority */}
      <Menu
        width="w-48"
        trigger={({ open, toggle: t }) => (
          <FilterButton open={open} onClick={t} count={filters.priorities.length} icon="flag">
            Priority
          </FilterButton>
        )}
      >
        <MenuLabel>Priority</MenuLabel>
        {data.priority
          .slice()
          .sort((a, b) => b.id - a.id)
          .map((p) => {
            const style = priorityStyle(p.id);
            return (
              <Checkbox
                key={p.id}
                checked={filters.priorities.includes(p.id)}
                onChange={() =>
                  onChange({ ...filters, priorities: toggle(filters.priorities, p.id) })
                }
                label={
                  <span className="flex items-center gap-2">
                    <Icon name={style.icon} size={13} className={style.color} strokeWidth={2.5} />
                    {p.name}
                  </span>
                }
              />
            );
          })}
      </Menu>

      {active > 0 && (
        <Button
          size="sm"
          variant="ghost"
          icon="close"
          onClick={() => onChange({ ...EMPTY_FILTERS, text: filters.text })}
        >
          Clear
        </Button>
      )}

      <div className="flex-1" />
      {trailing}
    </div>
  );
}

function FilterButton({
  children,
  onClick,
  open,
  count,
  icon,
}: {
  children: React.ReactNode;
  onClick: () => void;
  open: boolean;
  count: number;
  icon: "user" | "tag" | "layers" | "flag";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
        count > 0 || open
          ? "border-accent/40 bg-accent/10 text-accent"
          : "border-line bg-surface text-ink-muted hover:bg-surface-hover hover:text-ink",
      )}
    >
      <Icon name={icon} size={13} />
      {children}
      {count > 0 && <Badge tone="accent">{count}</Badge>}
      <Icon name="chevron-down" size={12} />
    </button>
  );
}
