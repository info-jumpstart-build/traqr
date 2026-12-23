import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useProject } from "../app/project";
import { useData, useStore } from "../data/store";
import {
  activeSprint,
  formatShortDate,
  isOverdue,
  memberName,
  progressOf,
  taskKey,
} from "../data/selectors";
import { STATUS_COLUMNS, TaskStatusId, type Task } from "../data/types";
import { Icon, type IconName } from "../ui/Icon";
import { Badge, Button, cx, EmptyState, ProgressBar } from "../ui/primitives";
import { MemberAvatar, PriorityIcon, statusStyle, StatusPill, TaskRef } from "../ui/domain";

export function DashboardPage() {
  const data = useData();
  const { currentUserId } = useStore();
  const { project, projectId, setProjectId } = useProject();
  const navigate = useNavigate();

  const me = data.member.find((m) => m.id === currentUserId);
  const projectTasks = useMemo(
    () => data.task.filter((t) => t.project_id === projectId),
    [data.task, projectId],
  );

  const myTasks = useMemo(
    () =>
      data.task
        .filter((t) => t.assigned_to === currentUserId && t.status_id !== TaskStatusId.Done)
        .sort((a, b) => b.priority_id - a.priority_id),
    [data.task, currentUserId],
  );

  const overdue = useMemo(() => projectTasks.filter(isOverdue), [projectTasks]);
  const blocked = useMemo(
    () => projectTasks.filter((t) => t.status_id === TaskStatusId.Blocked),
    [projectTasks],
  );
  const sprint = projectId != null ? activeSprint(data, projectId) : undefined;
  const sprintTasks = sprint ? projectTasks.filter((t) => t.sprint_id === sprint.id) : [];
  const sprintProgress = progressOf(sprintTasks);

  const statusCounts = useMemo(
    () =>
      STATUS_COLUMNS.map((id) => ({
        id,
        label: statusStyle(id).label,
        dot: statusStyle(id).dot,
        count: projectTasks.filter((t) => t.status_id === id).length,
      })),
    [projectTasks],
  );

  const recentComments = useMemo(() => data.comment.slice(-6).reverse(), [data.comment]);

  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <header className="mb-5">
          <h1 className="text-xl font-semibold text-ink">
            {greeting()}, {me?.first_name ?? "there"}
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {myTasks.length === 0
              ? "You have no open issues assigned. Nice."
              : `You have ${myTasks.length} open ${myTasks.length === 1 ? "issue" : "issues"} assigned to you.`}
          </p>
        </header>

        {/* Stat tiles */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            icon="user"
            label="Assigned to me"
            value={myTasks.length}
            tone="accent"
            onClick={() => navigate("/backlog")}
          />
          <Stat
            icon="alert"
            label="Overdue"
            value={overdue.length}
            tone={overdue.length > 0 ? "danger" : "neutral"}
          />
          <Stat
            icon="flag"
            label="Blocked"
            value={blocked.length}
            tone={blocked.length > 0 ? "warning" : "neutral"}
          />
          <Stat
            icon="check"
            label="Done this project"
            value={projectTasks.filter((t) => t.status_id === TaskStatusId.Done).length}
            tone="success"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          {/* Left column */}
          <div className="space-y-4">
            {/* My work */}
            <Panel
              title="My work"
              icon="user"
              action={
                <Button size="sm" variant="ghost" iconRight="chevron-right" onClick={() => navigate("/board")}>
                  Board
                </Button>
              }
            >
              {myTasks.length === 0 ? (
                <EmptyState
                  icon="check"
                  title="Inbox zero"
                  description="Nothing is assigned to you right now."
                />
              ) : (
                <ul className="space-y-0.5">
                  {myTasks.slice(0, 7).map((t) => (
                    <li key={t.id} className="flex items-center gap-1">
                      <PriorityIcon priorityId={t.priority_id} size={13} />
                      <div className="min-w-0 flex-1">
                        <TaskRef task={t} />
                      </div>
                      {t.due_date && (
                        <span
                          className={cx(
                            "shrink-0 text-2xs",
                            isOverdue(t) ? "font-medium text-danger" : "text-ink-subtle",
                          )}
                        >
                          {formatShortDate(t.due_date)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Active sprint */}
            {sprint && (
              <Panel
                title={`Active sprint · ${sprint.name}`}
                icon="clock"
                action={
                  <Button size="sm" variant="ghost" iconRight="chevron-right" onClick={() => navigate("/backlog")}>
                    Backlog
                  </Button>
                }
              >
                <div className="mb-3">
                  {sprint.goal && (
                    <p className="mb-2 text-xs italic text-ink-muted">“{sprint.goal}”</p>
                  )}
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-muted">
                      {formatShortDate(sprint.start_date)} – {formatShortDate(sprint.end_date)}
                    </span>
                    <span className="font-medium text-ink">
                      {sprintProgress.done}/{sprintProgress.total} done
                    </span>
                  </div>
                  <ProgressBar
                    pct={sprintProgress.pct}
                    tone={sprintProgress.pct === 100 ? "success" : "accent"}
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {statusCounts.map((s) => {
                    const inSprint = sprintTasks.filter((t) => t.status_id === s.id).length;
                    return (
                      <div
                        key={s.id}
                        className="rounded-md border border-line bg-surface-sunken/60 px-2 py-1.5 text-center"
                      >
                        <div className="mb-1 flex items-center justify-center gap-1">
                          <span className={cx("h-1.5 w-1.5 rounded-full", s.dot)} />
                        </div>
                        <p className="text-sm font-semibold text-ink">{inSprint}</p>
                        <p className="truncate text-[9px] uppercase tracking-wide text-ink-subtle">
                          {s.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )}

            {/* Attention needed */}
            {(overdue.length > 0 || blocked.length > 0) && (
              <Panel title="Needs attention" icon="alert">
                <ul className="space-y-0.5">
                  {[...blocked, ...overdue]
                    .filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i)
                    .slice(0, 6)
                    .map((t) => (
                      <li key={t.id} className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <TaskRef task={t} />
                        </div>
                        {t.status_id === TaskStatusId.Blocked ? (
                          <Badge tone="danger">Blocked</Badge>
                        ) : (
                          <Badge tone="warning">Overdue</Badge>
                        )}
                      </li>
                    ))}
                </ul>
              </Panel>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Project switcher cards */}
            <Panel title="Projects" icon="package">
              <ul className="space-y-1">
                {data.project.map((p) => {
                  const tasks = data.task.filter((t) => t.project_id === p.id);
                  const prog = progressOf(tasks);
                  const status = data.project_status.find((s) => s.id === p.status_id);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setProjectId(p.id);
                          navigate("/board");
                        }}
                        className={cx(
                          "w-full rounded-md border p-2.5 text-left transition-colors",
                          p.id === projectId
                            ? "border-accent/40 bg-accent/8"
                            : "border-line hover:bg-surface-hover",
                        )}
                      >
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">
                            {p.name}
                          </span>
                          <Badge tone={p.status_id === 101 ? "success" : "neutral"}>
                            {status?.name}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <ProgressBar pct={prog.pct} className="flex-1" />
                          <span className="shrink-0 text-2xs tabular-nums text-ink-muted">
                            {prog.done}/{prog.total}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            {/* Status breakdown */}
            <Panel title={`Status · ${project?.name ?? ""}`} icon="board">
              <ul className="space-y-2">
                {statusCounts.map((s) => {
                  const total = projectTasks.length || 1;
                  return (
                    <li key={s.id} className="flex items-center gap-2.5">
                      <StatusPill statusId={s.id} className="w-24 justify-start" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                        <div
                          className={cx("h-full rounded-full", s.dot)}
                          style={{ width: `${(s.count / total) * 100}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-2xs tabular-nums text-ink-muted">
                        {s.count}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            {/* Recent activity */}
            <Panel title="Recent activity" icon="comment">
              {recentComments.length === 0 ? (
                <p className="py-2 text-xs text-ink-subtle">No activity yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {recentComments.map((c) => {
                    const author = data.member.find((m) => m.id === c.author_id);
                    const task = data.task.find((t) => t.id === c.task_id);
                    return (
                      <li key={c.id} className="flex gap-2">
                        <MemberAvatar member={author} size="xs" />
                        <div className="min-w-0 flex-1">
                          <p className="text-2xs text-ink-muted">
                            <span className="font-medium text-ink">{memberName(author)}</span>
                            {" commented on "}
                            {task && (
                              <Link
                                to={`/task/${task.id}`}
                                className="font-mono text-accent hover:underline"
                              >
                                {taskKey(data, task)}
                              </Link>
                            )}
                          </p>
                          <p className="line-clamp-2 text-2xs text-ink-subtle">{c.body}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Stat({
  icon,
  label,
  value,
  tone = "neutral",
  onClick,
}: {
  icon: IconName;
  label: string;
  value: number;
  tone?: "neutral" | "accent" | "danger" | "warning" | "success";
  onClick?: () => void;
}) {
  const tones: Record<string, string> = {
    neutral: "text-ink-muted bg-surface-sunken",
    accent: "text-accent bg-accent/12",
    danger: "text-danger bg-danger/12",
    warning: "text-warning bg-warning/12",
    success: "text-success bg-success/12",
  };
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={cx(
        "flex items-center gap-3 rounded-lg border border-line bg-surface p-3 text-left transition-all",
        onClick && "hover:border-line-strong hover:shadow-lift",
      )}
    >
      <span className={cx("flex h-9 w-9 items-center justify-center rounded-md", tones[tone])}>
        <Icon name={icon} size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-lg font-semibold leading-tight text-ink">{value}</p>
        <p className="truncate text-2xs text-ink-muted">{label}</p>
      </div>
    </Tag>
  );
}

function Panel({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon: IconName;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-line bg-surface">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <Icon name={icon} size={14} className="text-ink-subtle" />
        <h2 className="min-w-0 flex-1 truncate text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {title}
        </h2>
        {action}
      </header>
      <div className="p-3">{children}</div>
    </section>
  );
}

export type { Task };
