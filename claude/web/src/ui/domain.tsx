// Components that encode traqr's domain semantics: how a status looks, what a
// priority signals, how a task reads at a glance on a board.

import { Link } from "react-router-dom";

import { useData } from "../data/store";
import {
  isOverdue,
  labelsForTask,
  memberInitials,
  memberName,
  relativeDay,
  taskKey,
} from "../data/selectors";
import { PriorityId, TaskStatusId, type Member, type Task } from "../data/types";
import { Icon, type IconName } from "./Icon";
import { Avatar, Badge, cx, Tooltip } from "./primitives";

// --- Status ----------------------------------------------------------------

const STATUS_STYLE: Record<number, { tone: string; dot: string; label: string }> = {
  [TaskStatusId.ToDo]: {
    tone: "bg-surface-sunken text-ink-muted border-line",
    dot: "bg-ink-subtle",
    label: "To Do",
  },
  [TaskStatusId.InProgress]: {
    tone: "bg-info/12 text-info border-info/25",
    dot: "bg-info",
    label: "In Progress",
  },
  [TaskStatusId.InReview]: {
    tone: "bg-purple/12 text-purple border-purple/25",
    dot: "bg-purple",
    label: "In Review",
  },
  [TaskStatusId.Blocked]: {
    tone: "bg-danger/12 text-danger border-danger/25",
    dot: "bg-danger",
    label: "Blocked",
  },
  [TaskStatusId.Done]: {
    tone: "bg-success/12 text-success border-success/25",
    dot: "bg-success",
    label: "Done",
  },
};

export function statusStyle(id: number) {
  return (
    STATUS_STYLE[id] ?? {
      tone: "bg-surface-sunken text-ink-muted border-line",
      dot: "bg-ink-subtle",
      label: "Unknown",
    }
  );
}

export function StatusPill({ statusId, className }: { statusId: number; className?: string }) {
  const s = statusStyle(statusId);
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-2xs font-medium whitespace-nowrap",
        s.tone,
        className,
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

export function StatusDot({ statusId }: { statusId: number }) {
  return <span className={cx("h-2 w-2 rounded-full", statusStyle(statusId).dot)} />;
}

// --- Priority --------------------------------------------------------------

const PRIORITY_STYLE: Record<number, { icon: IconName; color: string; label: string }> = {
  [PriorityId.Highest]: { icon: "arrow-up", color: "text-danger", label: "Highest" },
  [PriorityId.High]: { icon: "arrow-up", color: "text-warning", label: "High" },
  [PriorityId.Medium]: { icon: "arrow-right", color: "text-info", label: "Medium" },
  [PriorityId.Low]: { icon: "arrow-down", color: "text-ink-subtle", label: "Low" },
  [PriorityId.Lowest]: { icon: "arrow-down", color: "text-ink-subtle", label: "Lowest" },
};

export function priorityStyle(id: number) {
  return PRIORITY_STYLE[id] ?? { icon: "arrow-right" as IconName, color: "text-ink-subtle", label: "—" };
}

export function PriorityIcon({ priorityId, size = 14 }: { priorityId: number; size?: number }) {
  const p = priorityStyle(priorityId);
  return (
    <Tooltip label={`${p.label} priority`}>
      <Icon name={p.icon} size={size} className={p.color} strokeWidth={2.5} />
    </Tooltip>
  );
}

// --- People ----------------------------------------------------------------

export function MemberAvatar({
  member,
  size = "sm",
}: {
  member: Member | undefined | null;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  if (!member) {
    const box = { xs: "h-5 w-5", sm: "h-6 w-6", md: "h-7 w-7", lg: "h-10 w-10" }[size];
    return (
      <span
        title="Unassigned"
        className={cx(
          "inline-flex items-center justify-center rounded-full border border-dashed border-line-strong text-ink-subtle",
          box,
        )}
      >
        <Icon name="user" size={size === "lg" ? 16 : 11} />
      </span>
    );
  }
  return (
    <Avatar
      initials={memberInitials(member)}
      name={memberName(member)}
      seed={member.id}
      size={size}
    />
  );
}

export function AvatarStack({ members, max = 4 }: { members: Member[]; max?: number }) {
  const shown = members.slice(0, max);
  const rest = members.length - shown.length;
  return (
    <div className="flex -space-x-1.5">
      {shown.map((m) => (
        <MemberAvatar key={m.id} member={m} size="xs" />
      ))}
      {rest > 0 && (
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface-sunken text-[9px] font-semibold text-ink-muted ring-2 ring-surface">
          +{rest}
        </span>
      )}
    </div>
  );
}

// --- Epic ------------------------------------------------------------------

export function EpicChip({ epicId, className }: { epicId: number | null | undefined; className?: string }) {
  const data = useData();
  if (epicId == null) return null;
  const epic = data.epic.find((e) => e.id === epicId);
  if (!epic) return null;

  return (
    <span
      className={cx(
        "inline-flex max-w-[10rem] items-center gap-1 rounded px-1.5 py-0.5 text-2xs font-medium",
        className,
      )}
      style={{
        backgroundColor: `${epic.color ?? "#6b7280"}22`,
        color: epic.color ?? undefined,
      }}
      title={epic.name}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-sm"
        style={{ backgroundColor: epic.color ?? "#6b7280" }}
      />
      <span className="truncate">{epic.name}</span>
    </span>
  );
}

export function LabelChip({ name }: { name: string }) {
  return (
    <span className="rounded bg-surface-sunken px-1.5 py-0.5 text-2xs font-medium text-ink-muted">
      {name}
    </span>
  );
}

// --- Task key --------------------------------------------------------------

export function TaskKey({ task, className }: { task: Task; className?: string }) {
  const data = useData();
  return (
    <span className={cx("font-mono text-2xs font-medium text-ink-subtle", className)}>
      {taskKey(data, task)}
    </span>
  );
}

// --- Task card (board) -----------------------------------------------------

export function TaskCard({
  task,
  onOpen,
  dragging,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  onOpen: () => void;
  dragging?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}) {
  const data = useData();
  const assignee = data.member.find((m) => m.id === task.assigned_to);
  const labels = labelsForTask(data, task.id);
  const subtaskCount = data.task.filter((t) => t.parent_task_id === task.id).length;
  const commentCount = data.comment.filter((c) => c.task_id === task.id).length;
  const attachmentCount = data.attachment.filter((a) => a.task_id === task.id).length;
  const overdue = isOverdue(task);

  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      tabIndex={0}
      role="button"
      className={cx(
        "group cursor-pointer select-none rounded-card border border-line bg-surface p-2.5",
        "shadow-card transition-all hover:border-line-strong hover:shadow-lift active:cursor-grabbing",
        dragging && "is-dragging",
      )}
    >
      {task.epic_id != null && (
        <div className="mb-1.5">
          <EpicChip epicId={task.epic_id} />
        </div>
      )}

      <p className="mb-2 line-clamp-3 text-[13px] font-medium leading-snug text-ink">
        {task.title}
      </p>

      {labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {labels.slice(0, 3).map((l) => (
            <LabelChip key={l.id} name={l.name} />
          ))}
          {labels.length > 3 && <LabelChip name={`+${labels.length - 3}`} />}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <TaskKey task={task} />
          <PriorityIcon priorityId={task.priority_id} size={13} />
          {task.estimate_hours != null && (
            <span className="text-2xs text-ink-subtle">{task.estimate_hours}h</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {subtaskCount > 0 && (
            <Meta icon="layers" value={subtaskCount} label={`${subtaskCount} subtasks`} />
          )}
          {commentCount > 0 && (
            <Meta icon="comment" value={commentCount} label={`${commentCount} comments`} />
          )}
          {attachmentCount > 0 && (
            <Meta icon="paperclip" value={attachmentCount} label={`${attachmentCount} files`} />
          )}
          <MemberAvatar member={assignee} size="xs" />
        </div>
      </div>

      {task.due_date && (
        <div
          className={cx(
            "mt-2 flex items-center gap-1 text-2xs",
            overdue ? "font-medium text-danger" : "text-ink-subtle",
          )}
        >
          <Icon name={overdue ? "alert" : "calendar"} size={11} />
          {overdue ? `Overdue ${relativeDay(task.due_date)}` : `Due ${relativeDay(task.due_date)}`}
        </div>
      )}
    </article>
  );
}

function Meta({ icon, value, label }: { icon: IconName; value: number; label: string }) {
  return (
    <Tooltip label={label}>
      <span className="flex items-center gap-0.5 text-2xs text-ink-subtle">
        <Icon name={icon} size={11} />
        {value}
      </span>
    </Tooltip>
  );
}

// --- Task row (backlog / lists) --------------------------------------------

export function TaskRow({
  task,
  onOpen,
  draggable,
  onDragStart,
  onDragEnd,
  dragging,
  trailing,
}: {
  task: Task;
  onOpen: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  dragging?: boolean;
  trailing?: React.ReactNode;
}) {
  const data = useData();
  const assignee = data.member.find((m) => m.id === task.assigned_to);
  const labels = labelsForTask(data, task.id);

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      className={cx(
        "group flex cursor-pointer items-center gap-2.5 border-b border-line px-3 py-2 transition-colors",
        "hover:bg-surface-hover",
        dragging && "is-dragging",
      )}
    >
      {draggable && (
        <Icon
          name="grip"
          size={14}
          className="shrink-0 text-ink-subtle opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}
      <PriorityIcon priorityId={task.priority_id} size={13} />
      <TaskKey task={task} className="w-20 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{task.title}</span>

      {labels.slice(0, 2).map((l) => (
        <LabelChip key={l.id} name={l.name} />
      ))}
      <EpicChip epicId={task.epic_id} className="hidden lg:inline-flex" />

      {task.estimate_hours != null && (
        <Badge className="hidden sm:inline-flex">{task.estimate_hours}h</Badge>
      )}
      <StatusPill statusId={task.status_id} className="hidden sm:inline-flex" />
      <MemberAvatar member={assignee} size="xs" />
      {trailing}
    </div>
  );
}

// --- Task link (inline reference) ------------------------------------------

export function TaskRef({ task }: { task: Task }) {
  const data = useData();
  return (
    <Link
      to={`/task/${task.id}`}
      className="group flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-surface-hover"
    >
      <StatusDot statusId={task.status_id} />
      <span className="font-mono text-2xs text-ink-subtle">{taskKey(data, task)}</span>
      <span
        className={cx(
          "min-w-0 flex-1 truncate text-[13px] text-ink group-hover:text-accent",
          task.status_id === TaskStatusId.Done && "line-through decoration-ink-subtle",
        )}
      >
        {task.title}
      </span>
      <MemberAvatar member={data.member.find((m) => m.id === task.assigned_to)} size="xs" />
    </Link>
  );
}
