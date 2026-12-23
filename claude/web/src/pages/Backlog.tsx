import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useProject } from "../app/project";
import { useData, useStore } from "../data/store";
import { formatShortDate, progressOf } from "../data/selectors";
import { SprintStatusId, TaskStatusId, type Sprint, type Task } from "../data/types";
import { Icon } from "../ui/Icon";
import {
  Badge,
  Button,
  cx,
  EmptyState,
  IconButton,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  ProgressBar,
} from "../ui/primitives";
import { TaskRow } from "../ui/domain";
import { applyFilters, FilterBar, useFilters } from "../ui/FilterBar";
import { NewTaskDialog } from "./NewTaskDialog";

export function BacklogPage() {
  const data = useData();
  const { upsert } = useStore();
  const { project, projectId } = useProject();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Deep link from the sidebar's epic list: /backlog?epic=104
  const epicParam = searchParams.get("epic");
  const [filters, setFilters] = useFilters(
    epicParam ? { epics: [Number(epicParam)] } : {},
  );

  const [collapsed, setCollapsed] = useState<Set<number | "backlog">>(new Set());
  const [dragging, setDragging] = useState<number | null>(null);
  const [dropZone, setDropZone] = useState<number | "backlog" | null>(null);
  const [creatingIn, setCreatingIn] = useState<number | "backlog" | null>(null);

  const tasks = useMemo(
    () => applyFilters(data, data.task.filter((t) => t.project_id === projectId), filters),
    [data, projectId, filters],
  );

  const sprints = useMemo(
    () =>
      data.sprint
        .filter((s) => s.project_id === projectId)
        .slice()
        // Active first, then planned, then completed -- the order you plan in.
        .sort((a, b) => sprintRank(a) - sprintRank(b) || (a.start_date ?? "").localeCompare(b.start_date ?? "")),
    [data.sprint, projectId],
  );

  const backlogTasks = tasks.filter((t) => t.sprint_id == null);

  function toggleCollapsed(key: number | "backlog") {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function moveToSprint(taskId: number, sprintId: number | null) {
    const task = data.task.find((t) => t.id === taskId);
    if (!task || task.sprint_id === sprintId) return;
    upsert("task", { ...task, sprint_id: sprintId });
  }

  if (!project) {
    return (
      <div className="p-8">
        <EmptyState icon="package" title="No project selected" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="shrink-0 border-b border-line bg-surface px-4 py-3">
        <div className="mb-3 flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold text-ink">{project.name}</h1>
              <Badge tone="accent">Backlog</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              {tasks.length} issues · {backlogTasks.length} unscheduled
            </p>
          </div>
          <div className="flex-1" />
          <Button variant="primary" size="sm" icon="plus" onClick={() => setCreatingIn("backlog")}>
            New issue
          </Button>
        </div>
        <FilterBar filters={filters} onChange={setFilters} projectId={projectId} />
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto scroll-thin p-4">
        {sprints.map((sprint) => (
          <SprintSection
            key={sprint.id}
            sprint={sprint}
            tasks={tasks.filter((t) => t.sprint_id === sprint.id)}
            collapsed={collapsed.has(sprint.id)}
            onToggle={() => toggleCollapsed(sprint.id)}
            isDropTarget={dropZone === sprint.id}
            dragging={dragging}
            onDragOverZone={() => setDropZone(sprint.id)}
            onDragLeaveZone={() => setDropZone((z) => (z === sprint.id ? null : z))}
            onDropTask={(taskId) => {
              moveToSprint(taskId, sprint.id);
              setDropZone(null);
              setDragging(null);
            }}
            onDragStartTask={setDragging}
            onDragEndTask={() => {
              setDragging(null);
              setDropZone(null);
            }}
            onOpenTask={(t) => navigate(`/task/${t.id}`)}
            onAdd={() => setCreatingIn(sprint.id)}
          />
        ))}

        {/* Unscheduled backlog */}
        <Section
          title="Backlog"
          subtitle={`${backlogTasks.length} issues`}
          collapsed={collapsed.has("backlog")}
          onToggle={() => toggleCollapsed("backlog")}
          isDropTarget={dropZone === "backlog"}
          onDragOver={() => setDropZone("backlog")}
          onDragLeave={() => setDropZone((z) => (z === "backlog" ? null : z))}
          onDrop={(taskId) => {
            moveToSprint(taskId, null);
            setDropZone(null);
            setDragging(null);
          }}
          action={
            <IconButton icon="plus" label="Add issue to backlog" size="sm" onClick={() => setCreatingIn("backlog")} />
          }
        >
          {backlogTasks.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-ink-subtle">
              Backlog is empty — everything is scheduled into a sprint.
            </p>
          ) : (
            backlogTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                draggable
                dragging={dragging === task.id}
                onOpen={() => navigate(`/task/${task.id}`)}
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/task-id", String(task.id));
                  setDragging(task.id);
                }}
                onDragEnd={() => setDragging(null)}
                trailing={<MoveMenu task={task} sprints={sprints} onMove={moveToSprint} />}
              />
            ))
          )}
        </Section>
      </div>

      <NewTaskDialog
        open={creatingIn != null}
        onClose={() => setCreatingIn(null)}
        defaults={{
          project_id: projectId ?? undefined,
          sprint_id: typeof creatingIn === "number" ? creatingIn : null,
          status_id: TaskStatusId.ToDo,
        }}
      />
    </div>
  );
}

function sprintRank(s: Sprint): number {
  if (s.status_id === SprintStatusId.Active) return 0;
  if (s.status_id === SprintStatusId.Planned) return 1;
  return 2;
}

// --- Sprint section --------------------------------------------------------

function SprintSection({
  sprint,
  tasks,
  collapsed,
  onToggle,
  isDropTarget,
  dragging,
  onDragOverZone,
  onDragLeaveZone,
  onDropTask,
  onDragStartTask,
  onDragEndTask,
  onOpenTask,
  onAdd,
}: {
  sprint: Sprint;
  tasks: Task[];
  collapsed: boolean;
  onToggle: () => void;
  isDropTarget: boolean;
  dragging: number | null;
  onDragOverZone: () => void;
  onDragLeaveZone: () => void;
  onDropTask: (taskId: number) => void;
  onDragStartTask: (id: number) => void;
  onDragEndTask: () => void;
  onOpenTask: (task: Task) => void;
  onAdd: () => void;
}) {
  const data = useData();
  const { upsert } = useStore();
  const progress = progressOf(tasks);
  const estimate = tasks.reduce((s, t) => s + Number(t.estimate_hours ?? 0), 0);
  const isActive = sprint.status_id === SprintStatusId.Active;
  const isDone = sprint.status_id === SprintStatusId.Completed;
  const sprints = data.sprint.filter((s) => s.project_id === sprint.project_id);

  return (
    <Section
      title={sprint.name}
      badge={
        isActive ? (
          <Badge tone="success">Active</Badge>
        ) : isDone ? (
          <Badge>Completed</Badge>
        ) : (
          <Badge tone="info">Planned</Badge>
        )
      }
      subtitle={
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {sprint.start_date && (
            <span className="flex items-center gap-1">
              <Icon name="calendar" size={11} />
              {formatShortDate(sprint.start_date)} – {formatShortDate(sprint.end_date)}
            </span>
          )}
          <span>{tasks.length} issues</span>
          {estimate > 0 && <span>{estimate}h estimated</span>}
          {sprint.goal && <span className="truncate italic">“{sprint.goal}”</span>}
        </span>
      }
      collapsed={collapsed}
      onToggle={onToggle}
      isDropTarget={isDropTarget}
      onDragOver={onDragOverZone}
      onDragLeave={onDragLeaveZone}
      onDrop={onDropTask}
      trailing={
        tasks.length > 0 && (
          <div className="hidden w-28 items-center gap-2 sm:flex">
            <ProgressBar pct={progress.pct} tone={progress.pct === 100 ? "success" : "accent"} />
            <span className="text-2xs tabular-nums text-ink-muted">{progress.pct}%</span>
          </div>
        )
      }
      action={
        <>
          <IconButton icon="plus" label="Add issue to sprint" size="sm" onClick={onAdd} />
          <Menu
            align="right"
            trigger={({ toggle }) => (
              <IconButton icon="dots" label="Sprint actions" size="sm" onClick={toggle} />
            )}
          >
            <MenuLabel>Sprint status</MenuLabel>
            {data.sprint_status.map((s) => (
              <MenuItem
                key={s.id}
                selected={s.id === sprint.status_id}
                onClick={() => upsert("sprint", { ...sprint, status_id: s.id })}
              >
                {s.name}
              </MenuItem>
            ))}
            <MenuSeparator />
            <MenuItem
              icon="arrow-right"
              onClick={() => {
                // Roll unfinished work into the next planned sprint.
                const next = sprints.find(
                  (s) => s.id !== sprint.id && s.status_id === SprintStatusId.Planned,
                );
                for (const t of tasks) {
                  if (t.status_id !== TaskStatusId.Done) {
                    upsert("task", { ...t, sprint_id: next?.id ?? null });
                  }
                }
                upsert("sprint", { ...sprint, status_id: SprintStatusId.Completed });
              }}
            >
              Complete sprint
            </MenuItem>
          </Menu>
        </>
      }
    >
      {tasks.length === 0 ? (
        <p
          className={cx(
            "px-3 py-6 text-center text-xs transition-colors",
            isDropTarget ? "text-accent" : "text-ink-subtle",
          )}
        >
          {isDropTarget ? "Drop to add to this sprint" : "No issues — drag one here to plan it."}
        </p>
      ) : (
        tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            draggable
            dragging={dragging === task.id}
            onOpen={() => onOpenTask(task)}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/task-id", String(task.id));
              onDragStartTask(task.id);
            }}
            onDragEnd={onDragEndTask}
            trailing={
              <MoveMenu
                task={task}
                sprints={sprints}
                onMove={(taskId, sprintId) => upsert("task", { ...task, sprint_id: sprintId, id: taskId })}
              />
            }
          />
        ))
      )}
    </Section>
  );
}

// --- Collapsible section ---------------------------------------------------

function Section({
  title,
  subtitle,
  badge,
  collapsed,
  onToggle,
  children,
  action,
  trailing,
  isDropTarget,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  title: string;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  collapsed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  action?: React.ReactNode;
  trailing?: React.ReactNode;
  isDropTarget?: boolean;
  onDragOver?: () => void;
  onDragLeave?: () => void;
  onDrop?: (taskId: number) => void;
}) {
  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver?.();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        const id = Number(e.dataTransfer.getData("text/task-id"));
        if (!Number.isNaN(id)) onDrop?.(id);
      }}
      className={cx(
        "overflow-hidden rounded-lg border bg-surface transition-colors",
        isDropTarget ? "border-accent ring-1 ring-accent/30" : "border-line",
      )}
    >
      <header className="flex items-center gap-2 border-b border-line bg-surface-sunken/50 px-3 py-2">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 items-center gap-2 text-left"
        >
          <Icon
            name="chevron-right"
            size={14}
            className={cx("shrink-0 text-ink-subtle transition-transform", !collapsed && "rotate-90")}
          />
          <span className="truncate text-[13px] font-semibold text-ink">{title}</span>
          {badge}
        </button>
        {subtitle && (
          <span className="hidden min-w-0 flex-1 truncate text-2xs text-ink-muted md:block">
            {subtitle}
          </span>
        )}
        <div className="flex-1 md:hidden" />
        {trailing}
        {action}
      </header>
      {!collapsed && <div>{children}</div>}
    </section>
  );
}

// --- Move-to-sprint menu ---------------------------------------------------

function MoveMenu({
  task,
  sprints,
  onMove,
}: {
  task: Task;
  sprints: Sprint[];
  onMove: (taskId: number, sprintId: number | null) => void;
}) {
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Menu
        align="right"
        trigger={({ toggle }) => (
          <IconButton
            icon="dots"
            label="Move issue"
            size="sm"
            className="opacity-0 transition-opacity group-hover:opacity-100"
            onClick={toggle}
          />
        )}
      >
        <MenuLabel>Move to</MenuLabel>
        {sprints.map((s) => (
          <MenuItem
            key={s.id}
            selected={s.id === task.sprint_id}
            onClick={() => onMove(task.id, s.id)}
          >
            {s.name}
          </MenuItem>
        ))}
        <MenuSeparator />
        <MenuItem selected={task.sprint_id == null} onClick={() => onMove(task.id, null)}>
          Backlog
        </MenuItem>
      </Menu>
    </div>
  );
}
