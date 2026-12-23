import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useProject } from "../app/project";
import { useData, useStore } from "../data/store";
import { activeSprint, memberName, progressOf } from "../data/selectors";
import { STATUS_COLUMNS, TaskStatusId, type Task } from "../data/types";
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
  ProgressBar,
  Segmented,
} from "../ui/primitives";
import { MemberAvatar, statusStyle, TaskCard } from "../ui/domain";
import { applyFilters, FilterBar, useFilters } from "../ui/FilterBar";
import { NewTaskDialog } from "./NewTaskDialog";

type GroupBy = "none" | "epic" | "assignee";

export function BoardPage() {
  const data = useData();
  const { upsert } = useStore();
  const { project, projectId } = useProject();
  const navigate = useNavigate();

  const [filters, setFilters] = useFilters();
  const [groupBy, setGroupBy] = useState<GroupBy>("none");
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [creatingIn, setCreatingIn] = useState<number | null>(null);
  const [sprintOnly, setSprintOnly] = useState(true);

  const sprint = projectId != null ? activeSprint(data, projectId) : undefined;

  const tasks = useMemo(() => {
    let list = data.task.filter((t) => t.project_id === projectId);
    // A scrum board shows the active sprint; toggle off to see everything.
    if (sprintOnly && sprint) list = list.filter((t) => t.sprint_id === sprint.id);
    return applyFilters(data, list, filters);
  }, [data, projectId, filters, sprintOnly, sprint]);

  const moveTask = useCallback(
    (taskId: number, statusId: number) => {
      const task = data.task.find((t) => t.id === taskId);
      if (!task || task.status_id === statusId) return;
      upsert("task", { ...task, status_id: statusId });
    },
    [data.task, upsert],
  );

  const groups = useMemo(() => {
    if (groupBy === "none") return [{ key: "all", label: null, tasks }];

    if (groupBy === "epic") {
      const epics = data.epic.filter((e) => e.project_id === projectId);
      const out = epics.map((e) => ({
        key: `epic-${e.id}`,
        label: (
          <span className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: e.color ?? "#6b7280" }}
            />
            {e.name}
          </span>
        ),
        tasks: tasks.filter((t) => t.epic_id === e.id),
      }));
      const orphans = tasks.filter((t) => t.epic_id == null);
      if (orphans.length > 0) {
        out.push({ key: "epic-none", label: <span className="text-ink-muted">No epic</span>, tasks: orphans });
      }
      return out.filter((g) => g.tasks.length > 0);
    }

    const memberIds = Array.from(new Set(tasks.map((t) => t.assigned_to ?? -1)));
    return memberIds
      .map((id) => {
        const member = data.member.find((m) => m.id === id);
        return {
          key: `member-${id}`,
          label: (
            <span className="flex items-center gap-2">
              <MemberAvatar member={member} size="xs" />
              {memberName(member)}
            </span>
          ),
          tasks: tasks.filter((t) => (t.assigned_to ?? -1) === id),
        };
      })
      .filter((g) => g.tasks.length > 0);
  }, [groupBy, tasks, data.epic, data.member, projectId]);

  if (!project) {
    return (
      <div className="p-8">
        <EmptyState
          icon="package"
          title="No project selected"
          description="Pick a project from the switcher in the sidebar to see its board."
        />
      </div>
    );
  }

  const progress = progressOf(tasks);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="shrink-0 border-b border-line bg-surface px-4 py-3">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-semibold text-ink">{project.name}</h1>
              <Badge tone="accent">Board</Badge>
            </div>
            {sprint && sprintOnly ? (
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                <span className="font-medium text-ink">{sprint.name}</span>
                {sprint.goal ? ` · ${sprint.goal}` : ""}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-ink-muted">All issues in this project</p>
            )}
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <div className="hidden w-40 md:block">
              <div className="mb-1 flex items-center justify-between text-2xs text-ink-muted">
                <span>{progress.done} of {progress.total} done</span>
                <span className="font-medium text-ink">{progress.pct}%</span>
              </div>
              <ProgressBar pct={progress.pct} tone={progress.pct === 100 ? "success" : "accent"} />
            </div>
            <Button variant="primary" size="sm" icon="plus" onClick={() => setCreatingIn(TaskStatusId.ToDo)}>
              New issue
            </Button>
          </div>
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          projectId={projectId}
          trailing={
            <div className="flex items-center gap-2">
              {sprint && (
                <Segmented
                  value={sprintOnly ? "sprint" : "all"}
                  onChange={(v) => setSprintOnly(v === "sprint")}
                  options={[
                    { value: "sprint", label: "Active sprint" },
                    { value: "all", label: "All issues" },
                  ]}
                />
              )}
              <Menu
                align="right"
                width="w-48"
                trigger={({ toggle }) => (
                  <Button size="sm" icon="sort" iconRight="chevron-down" onClick={toggle}>
                    {groupBy === "none" ? "Group" : groupBy === "epic" ? "By epic" : "By assignee"}
                  </Button>
                )}
              >
                <MenuLabel>Group by</MenuLabel>
                <MenuItem selected={groupBy === "none"} onClick={() => setGroupBy("none")}>
                  None
                </MenuItem>
                <MenuItem selected={groupBy === "epic"} onClick={() => setGroupBy("epic")}>
                  Epic
                </MenuItem>
                <MenuItem selected={groupBy === "assignee"} onClick={() => setGroupBy("assignee")}>
                  Assignee
                </MenuItem>
              </Menu>
            </div>
          }
        />
      </div>

      {/* Columns */}
      <div className="min-h-0 flex-1 overflow-auto scroll-thin bg-canvas p-4">
        {tasks.length === 0 ? (
          <EmptyState
            icon="board"
            title="Nothing on the board"
            description={
              sprint && sprintOnly
                ? "No issues in the active sprint match your filters. Try switching to All issues."
                : "No issues match the current filters."
            }
            action={
              <Button variant="primary" size="sm" icon="plus" onClick={() => setCreatingIn(TaskStatusId.ToDo)}>
                Create the first issue
              </Button>
            }
          />
        ) : (
          <div className="space-y-6">
            {groups.map((group) => (
              <section key={group.key}>
                {group.label && (
                  <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink">
                    {group.label}
                    <Badge>{group.tasks.length}</Badge>
                  </div>
                )}
                <div className="grid auto-cols-[minmax(17rem,1fr)] grid-flow-col gap-3 overflow-x-auto scroll-thin pb-2">
                  {STATUS_COLUMNS.map((statusId) => {
                    const columnTasks = group.tasks.filter((t) => t.status_id === statusId);
                    const dropKey = `${group.key}:${statusId}`;
                    return (
                      <Column
                        key={statusId}
                        statusId={statusId}
                        tasks={columnTasks}
                        isDropTarget={dropTarget === dropKey}
                        draggingId={draggingId}
                        onDragOver={() => setDropTarget(dropKey)}
                        onDragLeave={() => setDropTarget((c) => (c === dropKey ? null : c))}
                        onDrop={(taskId) => {
                          moveTask(taskId, statusId);
                          setDropTarget(null);
                          setDraggingId(null);
                        }}
                        onDragStartTask={setDraggingId}
                        onDragEndTask={() => {
                          setDraggingId(null);
                          setDropTarget(null);
                        }}
                        onOpenTask={(t) => navigate(`/task/${t.id}`)}
                        onAdd={() => setCreatingIn(statusId)}
                      />
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <NewTaskDialog
        open={creatingIn != null}
        onClose={() => setCreatingIn(null)}
        defaults={{
          project_id: projectId ?? undefined,
          status_id: creatingIn ?? TaskStatusId.ToDo,
          sprint_id: sprintOnly && sprint ? sprint.id : undefined,
        }}
      />
    </div>
  );
}

// --- Column ----------------------------------------------------------------

function Column({
  statusId,
  tasks,
  isDropTarget,
  draggingId,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStartTask,
  onDragEndTask,
  onOpenTask,
  onAdd,
}: {
  statusId: number;
  tasks: Task[];
  isDropTarget: boolean;
  draggingId: number | null;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: (taskId: number) => void;
  onDragStartTask: (id: number) => void;
  onDragEndTask: () => void;
  onOpenTask: (task: Task) => void;
  onAdd: () => void;
}) {
  const style = statusStyle(statusId);
  const estimate = tasks.reduce((sum, t) => sum + Number(t.estimate_hours ?? 0), 0);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        const id = Number(e.dataTransfer.getData("text/task-id"));
        if (!Number.isNaN(id)) onDrop(id);
      }}
      className={cx(
        "flex min-h-[12rem] flex-col rounded-lg border bg-surface-sunken/60 transition-colors",
        isDropTarget ? "border-accent bg-accent/5" : "border-line",
      )}
    >
      <div className="flex items-center gap-2 px-2.5 py-2">
        <span className={cx("h-2 w-2 rounded-full", style.dot)} />
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {style.label}
        </h3>
        <Badge>{tasks.length}</Badge>
        <div className="flex-1" />
        {estimate > 0 && <span className="text-2xs text-ink-subtle">{estimate}h</span>}
        <IconButton icon="plus" label={`Add issue to ${style.label}`} size="sm" onClick={onAdd} />
      </div>

      <div className="flex-1 space-y-2 px-2 pb-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            dragging={draggingId === task.id}
            onOpen={() => onOpenTask(task)}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/task-id", String(task.id));
              e.dataTransfer.effectAllowed = "move";
              onDragStartTask(task.id);
            }}
            onDragEnd={onDragEndTask}
          />
        ))}

        {tasks.length === 0 && (
          <button
            type="button"
            onClick={onAdd}
            className={cx(
              "flex w-full items-center justify-center gap-1.5 rounded-card border border-dashed py-6 text-xs transition-colors",
              isDropTarget
                ? "border-accent text-accent"
                : "border-line text-ink-subtle hover:border-line-strong hover:text-ink-muted",
            )}
          >
            <Icon name="plus" size={13} />
            {isDropTarget ? "Drop here" : "Add issue"}
          </button>
        )}
      </div>
    </div>
  );
}
