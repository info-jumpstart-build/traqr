import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useData, useStore } from "../data/store";
import {
  attachmentsForTask,
  commentsForTask,
  formatBytes,
  formatDate,
  hoursLogged,
  labelsForTask,
  linksForTask,
  memberInitials,
  memberName,
  progressOf,
  relativeDay,
  subtasksOf,
  taskKey,
  watchersForTask,
  isOverdue,
} from "../data/selectors";
import { TaskStatusId, type Task } from "../data/types";
import { Icon, type IconName } from "../ui/Icon";
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  cx,
  EmptyState,
  Field,
  IconButton,
  InlineEdit,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Modal,
  ProgressBar,
  Select,
  Segmented,
  TextArea,
  TextInput,
} from "../ui/primitives";
import {
  MemberAvatar,
  PriorityIcon,
  priorityStyle,
  StatusPill,
  statusStyle,
  TaskRef,
} from "../ui/domain";
import { NewTaskDialog } from "./NewTaskDialog";

export function TaskDetailPage() {
  const { taskId } = useParams();
  const data = useData();
  const { upsert, remove, currentUserId } = useStore();
  const navigate = useNavigate();

  const id = Number(taskId);
  const task = data.task.find((t) => t.id === id);

  const [tab, setTab] = useState<"comments" | "worklog" | "attachments">("comments");
  const [creatingSubtask, setCreatingSubtask] = useState(false);
  const [linkingOpen, setLinkingOpen] = useState(false);

  const subtasks = useMemo(() => (task ? subtasksOf(data, task.id) : []), [data, task]);
  const links = useMemo(() => (task ? linksForTask(data, task.id) : []), [data, task]);
  const labels = useMemo(() => (task ? labelsForTask(data, task.id) : []), [data, task]);
  const watchers = useMemo(() => (task ? watchersForTask(data, task.id) : []), [data, task]);
  const comments = useMemo(() => (task ? commentsForTask(data, task.id) : []), [data, task]);
  const attachments = useMemo(() => (task ? attachmentsForTask(data, task.id) : []), [data, task]);

  if (!task) {
    return (
      <div className="p-8">
        <EmptyState
          icon="alert"
          title="Issue not found"
          description={`No issue with id ${taskId} exists in this dataset.`}
          action={
            <Button variant="primary" size="sm" onClick={() => navigate("/board")}>
              Back to board
            </Button>
          }
        />
      </div>
    );
  }

  const patch = (changes: Partial<Task>) => upsert("task", { ...task, ...changes });

  const parent = task.parent_task_id != null
    ? data.task.find((t) => t.id === task.parent_task_id)
    : undefined;
  const project = data.project.find((p) => p.id === task.project_id);
  const epic = data.epic.find((e) => e.id === task.epic_id);
  const subtaskProgress = progressOf(subtasks);
  const logged = hoursLogged(data, task.id);
  const isWatching = watchers.some((w) => w.id === currentUserId);

  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="mx-auto max-w-6xl px-4 py-4">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-1.5 text-xs text-ink-muted">
          <Link to="/board" className="hover:text-ink">
            {project?.name ?? "Project"}
          </Link>
          <Icon name="chevron-right" size={12} />
          {parent && (
            <>
              <Link to={`/task/${parent.id}`} className="max-w-[16rem] truncate hover:text-ink">
                {taskKey(data, parent)} {parent.title}
              </Link>
              <Icon name="chevron-right" size={12} />
            </>
          )}
          <span className="font-mono text-ink">{taskKey(data, task)}</span>

          <div className="flex-1" />

          <Button
            size="sm"
            variant="ghost"
            icon="eye"
            onClick={() => {
              const existing = data.task_watcher.find(
                (w) => w.task_id === task.id && w.member_id === currentUserId,
              );
              if (existing) remove("task_watcher", existing.id);
              else upsert("task_watcher", { task_id: task.id, member_id: currentUserId });
            }}
          >
            {isWatching ? "Watching" : "Watch"}
          </Button>
          <Menu
            align="right"
            trigger={({ toggle }) => (
              <IconButton icon="dots" label="More actions" size="sm" onClick={toggle} />
            )}
          >
            <MenuItem icon="plus" onClick={() => setCreatingSubtask(true)}>
              Add subtask
            </MenuItem>
            <MenuItem icon="link" onClick={() => setLinkingOpen(true)}>
              Link an issue
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              icon="trash"
              danger
              onClick={() => {
                remove("task", task.id);
                navigate("/board");
              }}
            >
              Delete issue
            </MenuItem>
          </Menu>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* --- Main column --- */}
          <div className="min-w-0 space-y-5">
            <div>
              <InlineEdit
                value={task.title}
                onSave={(title) => title && patch({ title })}
                className="text-xl font-semibold leading-snug text-ink"
                inputClassName="!text-xl !font-semibold"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusPill statusId={task.status_id} />
                <span className="flex items-center gap-1 text-xs text-ink-muted">
                  <PriorityIcon priorityId={task.priority_id} size={13} />
                  {priorityStyle(task.priority_id).label}
                </span>
                {epic && (
                  <Link
                    to={`/roadmap`}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-2xs font-medium"
                    style={{ backgroundColor: `${epic.color ?? "#6b7280"}22`, color: epic.color ?? undefined }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-sm"
                      style={{ backgroundColor: epic.color ?? "#6b7280" }}
                    />
                    {epic.name}
                  </Link>
                )}
                {task.due_date && (
                  <Badge tone={isOverdue(task) ? "danger" : "neutral"}>
                    <Icon name="calendar" size={11} />
                    {isOverdue(task) ? "Overdue" : "Due"} {relativeDay(task.due_date)}
                  </Badge>
                )}
              </div>
            </div>

            <Section title="Description">
              <InlineEdit
                multiline
                value={task.description ?? ""}
                onSave={(description) => patch({ description })}
                className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted"
              />
            </Section>

            {/* Subtasks */}
            <Section
              title="Subtasks"
              count={subtasks.length}
              action={
                <Button size="sm" variant="ghost" icon="plus" onClick={() => setCreatingSubtask(true)}>
                  Add
                </Button>
              }
            >
              {subtasks.length === 0 ? (
                <p className="px-2 py-3 text-xs text-ink-subtle">No subtasks yet.</p>
              ) : (
                <>
                  <div className="mb-2 flex items-center gap-2 px-2">
                    <ProgressBar
                      pct={subtaskProgress.pct}
                      tone={subtaskProgress.pct === 100 ? "success" : "accent"}
                      className="flex-1"
                    />
                    <span className="text-2xs text-ink-muted">
                      {subtaskProgress.done}/{subtaskProgress.total}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {subtasks.map((st) => (
                      <div key={st.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          title={st.status_id === TaskStatusId.Done ? "Reopen" : "Mark done"}
                          onClick={() =>
                            upsert("task", {
                              ...st,
                              status_id:
                                st.status_id === TaskStatusId.Done
                                  ? TaskStatusId.ToDo
                                  : TaskStatusId.Done,
                            })
                          }
                          className={cx(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                            st.status_id === TaskStatusId.Done
                              ? "border-success bg-success text-white"
                              : "border-line-strong hover:border-accent",
                          )}
                        >
                          {st.status_id === TaskStatusId.Done && (
                            <Icon name="check" size={10} strokeWidth={3} />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <TaskRef task={st} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Section>

            {/* Linked issues */}
            <Section
              title="Linked issues"
              count={links.length}
              action={
                <Button size="sm" variant="ghost" icon="link" onClick={() => setLinkingOpen(true)}>
                  Link
                </Button>
              }
            >
              {links.length === 0 ? (
                <p className="px-2 py-3 text-xs text-ink-subtle">No linked issues.</p>
              ) : (
                <div className="space-y-2">
                  {groupLinks(links).map(([type, group]) => (
                    <div key={type}>
                      <p className="px-2 pb-0.5 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                        {type}
                      </p>
                      {group.map((l) => (
                        <div key={l.id} className="group flex items-center gap-1">
                          <div className="min-w-0 flex-1">
                            <TaskRef task={l.task} />
                          </div>
                          <IconButton
                            icon="close"
                            label="Remove link"
                            size="sm"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                            onClick={() => remove("task_link", l.id)}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Activity */}
            <Section title="Activity">
              <div className="mb-3">
                <Segmented
                  value={tab}
                  onChange={setTab}
                  options={[
                    { value: "comments", label: `Comments ${comments.length}`, icon: "comment" },
                    { value: "worklog", label: `Work log ${logged}h`, icon: "clock" },
                    { value: "attachments", label: `Files ${attachments.length}`, icon: "paperclip" },
                  ]}
                />
              </div>

              {tab === "comments" && <CommentsTab taskId={task.id} />}
              {tab === "worklog" && <WorklogTab taskId={task.id} />}
              {tab === "attachments" && <AttachmentsTab taskId={task.id} />}
            </Section>
          </div>

          {/* --- Sidebar --- */}
          <aside className="space-y-3">
            <div className="rounded-lg border border-line bg-surface p-3">
              <h3 className="mb-3 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                Details
              </h3>
              <dl className="space-y-2.5">
                <Row label="Status">
                  <Menu
                    width="w-44"
                    trigger={({ toggle }) => (
                      <button type="button" onClick={toggle}>
                        <StatusPill statusId={task.status_id} />
                      </button>
                    )}
                  >
                    <MenuLabel>Move to</MenuLabel>
                    {data.task_status.map((s) => (
                      <MenuItem
                        key={s.id}
                        selected={s.id === task.status_id}
                        onClick={() => patch({ status_id: s.id })}
                      >
                        <span className="flex items-center gap-2">
                          <span className={cx("h-2 w-2 rounded-full", statusStyle(s.id).dot)} />
                          {s.name}
                        </span>
                      </MenuItem>
                    ))}
                  </Menu>
                </Row>

                <Row label="Assignee">
                  <Menu
                    width="w-56"
                    trigger={({ toggle }) => (
                      <button
                        type="button"
                        onClick={toggle}
                        className="flex items-center gap-1.5 rounded px-1 py-0.5 text-xs text-ink transition-colors hover:bg-surface-hover"
                      >
                        <MemberAvatar
                          member={data.member.find((m) => m.id === task.assigned_to)}
                          size="xs"
                        />
                        {memberName(data.member.find((m) => m.id === task.assigned_to))}
                      </button>
                    )}
                  >
                    <MenuItem onClick={() => patch({ assigned_to: null })}>Unassigned</MenuItem>
                    <MenuSeparator />
                    {data.member.map((m) => (
                      <MenuItem
                        key={m.id}
                        selected={m.id === task.assigned_to}
                        onClick={() => patch({ assigned_to: m.id })}
                      >
                        {memberName(m)}
                      </MenuItem>
                    ))}
                  </Menu>
                </Row>

                <Row label="Priority">
                  <Menu
                    width="w-44"
                    trigger={({ toggle }) => (
                      <button
                        type="button"
                        onClick={toggle}
                        className="flex items-center gap-1.5 rounded px-1 py-0.5 text-xs text-ink transition-colors hover:bg-surface-hover"
                      >
                        <PriorityIcon priorityId={task.priority_id} size={13} />
                        {priorityStyle(task.priority_id).label}
                      </button>
                    )}
                  >
                    {data.priority
                      .slice()
                      .sort((a, b) => b.id - a.id)
                      .map((p) => (
                        <MenuItem
                          key={p.id}
                          selected={p.id === task.priority_id}
                          onClick={() => patch({ priority_id: p.id })}
                        >
                          <span className="flex items-center gap-2">
                            <Icon
                              name={priorityStyle(p.id).icon}
                              size={13}
                              className={priorityStyle(p.id).color}
                              strokeWidth={2.5}
                            />
                            {p.name}
                          </span>
                        </MenuItem>
                      ))}
                  </Menu>
                </Row>

                <SelectRow
                  label="Epic"
                  value={task.epic_id}
                  onChange={(v) => patch({ epic_id: v })}
                  options={data.epic
                    .filter((e) => e.project_id === task.project_id)
                    .map((e) => ({ id: e.id, name: e.name }))}
                />
                <SelectRow
                  label="Sprint"
                  value={task.sprint_id}
                  emptyLabel="Backlog"
                  onChange={(v) => patch({ sprint_id: v })}
                  options={data.sprint
                    .filter((s) => s.project_id === task.project_id)
                    .map((s) => ({ id: s.id, name: s.name }))}
                />
                <SelectRow
                  label="Component"
                  value={task.component_id}
                  onChange={(v) => patch({ component_id: v })}
                  options={data.component
                    .filter((c) => c.project_id === task.project_id)
                    .map((c) => ({ id: c.id, name: c.name }))}
                />
                <SelectRow
                  label="Fix version"
                  value={task.fix_version_id}
                  onChange={(v) => patch({ fix_version_id: v })}
                  options={data.version
                    .filter((v) => v.project_id === task.project_id)
                    .map((v) => ({ id: v.id, name: v.name }))}
                />

                <Row label="Due date">
                  <input
                    type="date"
                    value={task.due_date ?? ""}
                    onChange={(e) => patch({ due_date: e.target.value || null })}
                    className="rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-ink hover:border-line focus:border-accent focus:outline-none"
                  />
                </Row>

                <Row label="Estimate">
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={task.estimate_hours ?? ""}
                    placeholder="—"
                    onChange={(e) =>
                      patch({ estimate_hours: e.target.value === "" ? null : Number(e.target.value) })
                    }
                    className="w-16 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-ink hover:border-line focus:border-accent focus:outline-none"
                  />
                </Row>

                <Row label="Logged">
                  <span className="text-xs text-ink">
                    {logged}h
                    {task.estimate_hours ? (
                      <span className="text-ink-subtle"> of {task.estimate_hours}h</span>
                    ) : null}
                  </span>
                </Row>
              </dl>
            </div>

            {/* Labels */}
            <div className="rounded-lg border border-line bg-surface p-3">
              <h3 className="mb-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                Labels
              </h3>
              <div className="mb-2 flex flex-wrap gap-1">
                {labels.length === 0 && <span className="text-xs text-ink-subtle">None</span>}
                {labels.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    title="Remove label"
                    onClick={() => {
                      const row = data.task_label.find(
                        (tl) => tl.task_id === task.id && tl.label_id === l.id,
                      );
                      if (row) remove("task_label", row.id);
                    }}
                    className="group inline-flex items-center gap-1 rounded bg-surface-sunken px-1.5 py-0.5 text-2xs font-medium text-ink-muted transition-colors hover:bg-danger/10 hover:text-danger"
                  >
                    {l.name}
                    <Icon name="close" size={9} className="opacity-0 group-hover:opacity-100" />
                  </button>
                ))}
              </div>
              <Menu
                width="w-48"
                trigger={({ toggle }) => (
                  <Button size="sm" variant="ghost" icon="plus" onClick={toggle}>
                    Add label
                  </Button>
                )}
              >
                {data.label.map((l) => {
                  const on = labels.some((x) => x.id === l.id);
                  return (
                    <Checkbox
                      key={l.id}
                      checked={on}
                      label={l.name}
                      onChange={() => {
                        if (on) {
                          const row = data.task_label.find(
                            (tl) => tl.task_id === task.id && tl.label_id === l.id,
                          );
                          if (row) remove("task_label", row.id);
                        } else {
                          upsert("task_label", { task_id: task.id, label_id: l.id });
                        }
                      }}
                    />
                  );
                })}
              </Menu>
            </div>

            {/* Watchers */}
            <div className="rounded-lg border border-line bg-surface p-3">
              <h3 className="mb-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                Watchers · {watchers.length}
              </h3>
              {watchers.length === 0 ? (
                <p className="text-xs text-ink-subtle">Nobody is watching this issue.</p>
              ) : (
                <div className="space-y-1">
                  {watchers.map((w) => (
                    <div key={w.id} className="flex items-center gap-2 text-xs text-ink">
                      <MemberAvatar member={w} size="xs" />
                      <span className="min-w-0 flex-1 truncate">{memberName(w)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="px-1 text-2xs text-ink-subtle">
              Created by {task.created_by ?? "—"} · Updated {formatDate(task.last_updated)}
            </p>
          </aside>
        </div>
      </div>

      <NewTaskDialog
        open={creatingSubtask}
        onClose={() => setCreatingSubtask(false)}
        defaults={{
          project_id: task.project_id,
          parent_task_id: task.id,
          epic_id: task.epic_id,
          sprint_id: task.sprint_id,
        }}
      />
      <LinkIssueDialog open={linkingOpen} onClose={() => setLinkingOpen(false)} task={task} />
    </div>
  );
}

// --- Layout helpers --------------------------------------------------------

function Section({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-1.5 flex items-center gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{title}</h2>
        {count != null && count > 0 && <Badge>{count}</Badge>}
        <div className="flex-1" />
        {action}
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <dt className="w-24 shrink-0 text-xs text-ink-subtle">{label}</dt>
      <dd className="min-w-0 flex-1">{children}</dd>
    </div>
  );
}

function SelectRow({
  label,
  value,
  options,
  onChange,
  emptyLabel = "None",
}: {
  label: string;
  value: number | null | undefined;
  options: { id: number; name: string }[];
  onChange: (v: number | null) => void;
  emptyLabel?: string;
}) {
  return (
    <Row label={label}>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="w-full cursor-pointer rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-ink transition-colors hover:border-line focus:border-accent focus:outline-none"
      >
        <option value="">{emptyLabel}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </Row>
  );
}

function groupLinks(links: ReturnType<typeof linksForTask>) {
  const map = new Map<string, typeof links>();
  for (const l of links) {
    const group = map.get(l.typeName) ?? [];
    group.push(l);
    map.set(l.typeName, group);
  }
  return Array.from(map.entries());
}

// --- Comments --------------------------------------------------------------

function CommentsTab({ taskId }: { taskId: number }) {
  const data = useData();
  const { upsert, remove, currentUserId } = useStore();
  const [draft, setDraft] = useState("");
  const comments = commentsForTask(data, taskId);
  const me = data.member.find((m) => m.id === currentUserId);

  function submit() {
    const body = draft.trim();
    if (!body) return;
    upsert("comment", { task_id: taskId, author_id: currentUserId, body });
    setDraft("");
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2.5">
        <Avatar
          initials={memberInitials(me)}
          name={memberName(me)}
          seed={me?.id ?? 0}
          size="md"
          className="mt-0.5"
        />
        <div className="min-w-0 flex-1">
          <TextArea
            rows={draft ? 3 : 1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
            }}
            placeholder="Leave a comment…"
          />
          {draft && (
            <div className="mt-1.5 flex items-center gap-2">
              <Button variant="primary" size="sm" onClick={submit}>
                Comment
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setDraft("")}>
                Cancel
              </Button>
              <span className="text-2xs text-ink-subtle">⌘↵ to submit</span>
            </div>
          )}
        </div>
      </div>

      {comments.length === 0 ? (
        <p className="py-4 text-center text-xs text-ink-subtle">
          No comments yet — start the conversation.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => {
            const author = data.member.find((m) => m.id === c.author_id);
            return (
              <li key={c.id} className="group flex gap-2.5">
                <MemberAvatar member={author} size="md" />
                <div className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 py-2">
                  <div className="mb-0.5 flex items-center gap-2">
                    <span className="text-xs font-medium text-ink">{memberName(author)}</span>
                    <span className="text-2xs text-ink-subtle">
                      {formatDate(c.last_updated) === "—" ? "just now" : formatDate(c.last_updated)}
                    </span>
                    <div className="flex-1" />
                    {c.author_id === currentUserId && (
                      <IconButton
                        icon="trash"
                        label="Delete comment"
                        size="sm"
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => remove("comment", c.id)}
                      />
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink-muted">
                    {c.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// --- Work log --------------------------------------------------------------

function WorklogTab({ taskId }: { taskId: number }) {
  const data = useData();
  const { upsert, remove, currentUserId } = useStore();
  const [hours, setHours] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  const logs = data.worklog
    .filter((w) => w.task_id === taskId)
    .slice()
    .sort((a, b) => b.work_date.localeCompare(a.work_date));
  const total = logs.reduce((s, w) => s + Number(w.hours_spent ?? 0), 0);

  function submit() {
    const h = Number(hours);
    if (!h || h <= 0) return;
    upsert("worklog", {
      task_id: taskId,
      member_id: currentUserId,
      work_date: date,
      hours_spent: h,
      description: note.trim() || null,
    });
    setHours("");
    setNote("");
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface p-3">
        <Field label="Hours" className="w-24">
          <TextInput
            type="number"
            min={0}
            step={0.5}
            value={hours}
            placeholder="0"
            onChange={(e) => setHours(e.target.value)}
          />
        </Field>
        <Field label="Date" className="w-40">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="What did you work on?" className="min-w-[12rem] flex-1">
          <TextInput
            value={note}
            placeholder="Optional note"
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
          />
        </Field>
        <Button variant="primary" onClick={submit} disabled={!hours}>
          Log work
        </Button>
      </div>

      {logs.length === 0 ? (
        <p className="py-4 text-center text-xs text-ink-subtle">No work logged yet.</p>
      ) : (
        <>
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="text-ink-muted">{logs.length} entries</span>
            <span className="font-medium text-ink">{total}h total</span>
          </div>
          <ul className="divide-y divide-[rgb(var(--line))] rounded-lg border border-line bg-surface">
            {logs.map((w) => {
              const member = data.member.find((m) => m.id === w.member_id);
              return (
                <li key={w.id} className="group flex items-center gap-2.5 px-3 py-2">
                  <MemberAvatar member={member} size="xs" />
                  <span className="w-14 shrink-0 text-xs font-medium text-ink">
                    {w.hours_spent}h
                  </span>
                  <span className="w-24 shrink-0 text-2xs text-ink-subtle">
                    {formatDate(w.work_date)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">
                    {w.description ?? "—"}
                  </span>
                  <IconButton
                    icon="trash"
                    label="Delete entry"
                    size="sm"
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => remove("worklog", w.id)}
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

// --- Attachments -----------------------------------------------------------

function AttachmentsTab({ taskId }: { taskId: number }) {
  const data = useData();
  const { remove } = useStore();
  const files = attachmentsForTask(data, taskId);

  if (files.length === 0) {
    return (
      <EmptyState
        icon="paperclip"
        title="No attachments"
        description="Files attached to this issue will appear here."
      />
    );
  }

  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {files.map((f) => {
        const uploader = data.member.find((m) => m.id === f.uploaded_by);
        return (
          <li
            key={f.id}
            className="group flex items-center gap-2.5 rounded-lg border border-line bg-surface p-2.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-ink-subtle">
              <Icon name={fileIcon(f.file_name)} size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink">{f.file_name}</p>
              <p className="truncate text-2xs text-ink-subtle">
                {formatBytes(f.file_size)} · {memberName(uploader)}
              </p>
            </div>
            <IconButton
              icon="trash"
              label="Remove attachment"
              size="sm"
              className="opacity-0 transition-opacity group-hover:opacity-100"
              onClick={() => remove("attachment", f.id)}
            />
          </li>
        );
      })}
    </ul>
  );
}

function fileIcon(name: string): IconName {
  const ext = name.split(".").pop()?.toLowerCase();
  if (!ext) return "paperclip";
  if (["png", "jpg", "jpeg", "gif", "fig", "svg"].includes(ext)) return "layers";
  if (["log", "txt", "md"].includes(ext)) return "backlog";
  if (["csv", "json", "xlsx"].includes(ext)) return "dashboard";
  return "paperclip";
}

// --- Link issue dialog -----------------------------------------------------

function LinkIssueDialog({
  open,
  onClose,
  task,
}: {
  open: boolean;
  onClose: () => void;
  task: Task;
}) {
  const data = useData();
  const { upsert } = useStore();
  const [linkTypeId, setLinkTypeId] = useState(data.link_type[0]?.id ?? 100);
  const [query, setQuery] = useState("");

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.task
      .filter((t) => t.id !== task.id && (!q || t.title.toLowerCase().includes(q)))
      .slice(0, 8);
  }, [data.task, query, task.id]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Link an issue"
      footer={<Button onClick={onClose}>Done</Button>}
    >
      <div className="space-y-3">
        <Field label="This issue">
          <Select value={linkTypeId} onChange={(e) => setLinkTypeId(Number(e.target.value))}>
            {data.link_type.map((lt) => (
              <option key={lt.id} value={lt.id}>
                {lt.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Search for an issue">
          <TextInput
            autoFocus
            value={query}
            placeholder="Type to search…"
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>

        <ul className="max-h-64 space-y-0.5 overflow-y-auto scroll-thin">
          {candidates.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  upsert("task_link", {
                    task_id: task.id,
                    related_task_id: t.id,
                    link_type_id: linkTypeId,
                  });
                  onClose();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface-hover"
              >
                <span className="font-mono text-2xs text-ink-subtle">{taskKey(data, t)}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.title}</span>
                <StatusPill statusId={t.status_id} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
