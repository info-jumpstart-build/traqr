import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useProject } from "../app/project";
import { useData, useStore } from "../data/store";
import { epicProgress, formatShortDate, parseDate, progressOf } from "../data/selectors";
import { EpicStatusId, type Epic, type Task } from "../data/types";
import { Icon } from "../ui/Icon";
import {
  Badge,
  cx,
  EmptyState,
  IconButton,
  Menu,
  MenuItem,
  MenuLabel,
  ProgressBar,
  Segmented,
  Tooltip,
} from "../ui/primitives";
import { MemberAvatar, StatusDot } from "../ui/domain";

type Zoom = "month" | "quarter";

const DAY_MS = 86_400_000;

export function RoadmapPage() {
  const data = useData();
  const { upsert } = useStore();
  const { project, projectId } = useProject();
  const navigate = useNavigate();

  const [zoom, setZoom] = useState<Zoom>("quarter");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const epics = useMemo(
    () => data.epic.filter((e) => e.project_id === projectId),
    [data.epic, projectId],
  );
  const versions = useMemo(
    () => data.version.filter((v) => v.project_id === projectId),
    [data.version, projectId],
  );

  // The timeline spans every dated artifact in the project, padded a little so
  // bars never touch the edges.
  const range = useMemo(() => {
    const dates: number[] = [];
    for (const e of epics) {
      const s = parseDate(e.start_date);
      const t = parseDate(e.target_date);
      if (s) dates.push(s.getTime());
      if (t) dates.push(t.getTime());
    }
    for (const v of versions) {
      const d = parseDate(v.release_date);
      if (d) dates.push(d.getTime());
    }
    for (const s of data.sprint.filter((x) => x.project_id === projectId)) {
      const a = parseDate(s.start_date);
      const b = parseDate(s.end_date);
      if (a) dates.push(a.getTime());
      if (b) dates.push(b.getTime());
    }
    if (dates.length === 0) {
      const now = Date.now();
      return { start: now - 30 * DAY_MS, end: now + 90 * DAY_MS };
    }
    const min = Math.min(...dates);
    const max = Math.max(...dates);
    const pad = Math.max((max - min) * 0.05, 7 * DAY_MS);
    return { start: min - pad, end: max + pad };
  }, [epics, versions, data.sprint, projectId]);

  const ticks = useMemo(() => buildTicks(range.start, range.end, zoom), [range, zoom]);
  const span = range.end - range.start;
  const pct = (ms: number) => ((ms - range.start) / span) * 100;
  const todayPct = pct(Date.now());

  if (!project) {
    return (
      <div className="p-8">
        <EmptyState icon="package" title="No project selected" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-ink">{project.name}</h1>
            <Badge tone="accent">Roadmap</Badge>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            {epics.length} epics · {versions.length} versions
          </p>
        </div>
        <div className="flex-1" />
        <Segmented
          value={zoom}
          onChange={setZoom}
          options={[
            { value: "month", label: "Months" },
            { value: "quarter", label: "Quarters" },
          ]}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-auto scroll-thin p-4">
        {epics.length === 0 ? (
          <EmptyState
            icon="roadmap"
            title="No epics yet"
            description="Epics group related issues and give the roadmap its shape."
          />
        ) : (
          <div className="min-w-[52rem] overflow-hidden rounded-lg border border-line bg-surface">
            {/* Timeline header */}
            <div className="flex border-b border-line bg-surface-sunken/50">
              <div className="w-64 shrink-0 border-r border-line px-3 py-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                Epic
              </div>
              <div className="relative flex-1">
                <div className="flex h-full">
                  {ticks.map((tick) => (
                    <div
                      key={tick.label}
                      className="flex-1 border-r border-line px-2 py-2 text-2xs font-medium text-ink-muted last:border-r-0"
                    >
                      {tick.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Rows */}
            <div className="relative">
              {/* Today marker spans every row. */}
              {todayPct >= 0 && todayPct <= 100 && (
                <div
                  className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-danger/70"
                  style={{ left: `calc(16rem + ${todayPct}% * (100% - 16rem) / 100%)` }}
                >
                  <span className="absolute -top-0 left-1 rounded bg-danger px-1 py-0.5 text-[9px] font-semibold text-white">
                    Today
                  </span>
                </div>
              )}

              {epics.map((epic) => {
                const epicTasks = data.task.filter((t) => t.epic_id === epic.id);
                const progress = epicProgress(data, epic);
                const isOpen = expanded.has(epic.id);
                const start = parseDate(epic.start_date);
                const end = parseDate(epic.target_date);

                return (
                  <div key={epic.id}>
                    <div className="flex border-b border-line transition-colors hover:bg-surface-hover/50">
                      {/* Label cell */}
                      <div className="flex w-64 shrink-0 items-center gap-1.5 border-r border-line px-2 py-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((s) => {
                              const next = new Set(s);
                              if (next.has(epic.id)) next.delete(epic.id);
                              else next.add(epic.id);
                              return next;
                            })
                          }
                          className="shrink-0 rounded p-0.5 text-ink-subtle transition-colors hover:bg-surface-hover"
                        >
                          <Icon
                            name="chevron-right"
                            size={13}
                            className={cx("transition-transform", isOpen && "rotate-90")}
                          />
                        </button>
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ backgroundColor: epic.color ?? "#6b7280" }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-ink">{epic.name}</p>
                          <p className="text-2xs text-ink-subtle">
                            {progress.done}/{progress.total} done
                          </p>
                        </div>
                        <Menu
                          align="right"
                          trigger={({ toggle }) => (
                            <IconButton icon="dots" label="Epic actions" size="sm" onClick={toggle} />
                          )}
                        >
                          <MenuLabel>Epic status</MenuLabel>
                          {data.epic_status.map((s) => (
                            <MenuItem
                              key={s.id}
                              selected={s.id === epic.status_id}
                              onClick={() => upsert("epic", { ...epic, status_id: s.id })}
                            >
                              {s.name}
                            </MenuItem>
                          ))}
                        </Menu>
                      </div>

                      {/* Bar cell */}
                      <div className="relative min-h-[3rem] flex-1">
                        <GridLines count={ticks.length} />
                        {start && end ? (
                          <EpicBar
                            epic={epic}
                            left={pct(start.getTime())}
                            width={Math.max(pct(end.getTime()) - pct(start.getTime()), 1.5)}
                            progress={progress.pct}
                          />
                        ) : (
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-2xs italic text-ink-subtle">
                            No dates set
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Child issues */}
                    {isOpen && (
                      <div className="bg-surface-sunken/40">
                        {epicTasks.length === 0 ? (
                          <p className="px-8 py-2 text-2xs text-ink-subtle">
                            No issues in this epic.
                          </p>
                        ) : (
                          epicTasks.map((task) => (
                            <EpicChildRow
                              key={task.id}
                              task={task}
                              pct={pct}
                              tickCount={ticks.length}
                              onOpen={() => navigate(`/task/${task.id}`)}
                            />
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Versions as milestone markers */}
            {versions.length > 0 && (
              <div className="flex border-t border-line bg-surface-sunken/50">
                <div className="w-64 shrink-0 border-r border-line px-3 py-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
                  Releases
                </div>
                <div className="relative min-h-[3rem] flex-1">
                  <GridLines count={ticks.length} />
                  {versions.map((v) => {
                    const d = parseDate(v.release_date);
                    if (!d) return null;
                    const versionTasks = data.task.filter((t) => t.fix_version_id === v.id);
                    const p = progressOf(versionTasks);
                    return (
                      <Tooltip
                        key={v.id}
                        label={`${v.name} · ${formatShortDate(v.release_date)} · ${p.done}/${p.total} done`}
                      >
                        <span
                          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                          style={{ left: `${pct(d.getTime())}%` }}
                        >
                          <span
                            className={cx(
                              "flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap",
                              v.released
                                ? "border-success/30 bg-success/15 text-success"
                                : "border-line-strong bg-surface text-ink-muted",
                            )}
                          >
                            <Icon name="package" size={10} />
                            {v.name}
                          </span>
                        </span>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Epic summary cards */}
        {epics.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {epics.map((epic) => {
              const p = epicProgress(data, epic);
              return (
                <button
                  key={epic.id}
                  type="button"
                  onClick={() => navigate(`/backlog?epic=${epic.id}`)}
                  className="rounded-lg border border-line bg-surface p-3 text-left transition-all hover:border-line-strong hover:shadow-lift"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: epic.color ?? "#6b7280" }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">
                      {epic.name}
                    </span>
                    <Badge
                      tone={
                        epic.status_id === EpicStatusId.Done
                          ? "success"
                          : epic.status_id === EpicStatusId.InProgress
                            ? "info"
                            : "neutral"
                      }
                    >
                      {data.epic_status.find((s) => s.id === epic.status_id)?.name}
                    </Badge>
                  </div>
                  <p className="mb-2 line-clamp-2 text-2xs text-ink-muted">{epic.description}</p>
                  <div className="flex items-center gap-2">
                    <ProgressBar pct={p.pct} tone={p.pct === 100 ? "success" : "accent"} className="flex-1" />
                    <span className="text-2xs tabular-nums text-ink-muted">
                      {p.done}/{p.total}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// --- Pieces ----------------------------------------------------------------

function GridLines({ count }: { count: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex-1 border-r border-line/60 last:border-r-0" />
      ))}
    </div>
  );
}

function EpicBar({
  epic,
  left,
  width,
  progress,
}: {
  epic: Epic;
  left: number;
  width: number;
  progress: number;
}) {
  const color = epic.color ?? "#6b7280";
  return (
    <Tooltip
      label={`${epic.name} · ${formatShortDate(epic.start_date)} – ${formatShortDate(epic.target_date)} · ${progress}%`}
    >
      <div
        className="absolute top-1/2 h-6 -translate-y-1/2 overflow-hidden rounded-md shadow-sm transition-transform hover:scale-y-110"
        style={{
          left: `${left}%`,
          width: `${width}%`,
          backgroundColor: `${color}33`,
          border: `1px solid ${color}66`,
        }}
      >
        {/* Fill shows how much of the epic is complete. */}
        <div
          className="h-full transition-[width] duration-500"
          style={{ width: `${progress}%`, backgroundColor: `${color}` , opacity: 0.55 }}
        />
        <span className="absolute inset-0 flex items-center px-1.5 text-[10px] font-medium text-ink">
          <span className="truncate">{progress}%</span>
        </span>
      </div>
    </Tooltip>
  );
}

function EpicChildRow({
  task,
  pct,
  tickCount,
  onOpen,
}: {
  task: Task;
  pct: (ms: number) => number;
  tickCount: number;
  onOpen: () => void;
}) {
  const data = useData();
  const assignee = data.member.find((m) => m.id === task.assigned_to);
  const due = parseDate(task.due_date);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      className="flex cursor-pointer border-b border-line/60 transition-colors hover:bg-surface-hover/60"
    >
      <div className="flex w-64 shrink-0 items-center gap-2 border-r border-line py-1.5 pl-9 pr-2">
        <StatusDot statusId={task.status_id} />
        <span className="min-w-0 flex-1 truncate text-2xs text-ink-muted">{task.title}</span>
        <MemberAvatar member={assignee} size="xs" />
      </div>
      <div className="relative min-h-[2rem] flex-1">
        <GridLines count={tickCount} />
        {due && (
          <Tooltip label={`Due ${formatShortDate(task.due_date)}`}>
            <span
              className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[1px] bg-ink-subtle"
              style={{ left: `${pct(due.getTime())}%` }}
            />
          </Tooltip>
        )}
      </div>
    </div>
  );
}

// --- Ticks -----------------------------------------------------------------

interface Tick {
  label: string;
}

function buildTicks(start: number, end: number, zoom: Zoom): Tick[] {
  const ticks: Tick[] = [];
  const cursor = new Date(start);
  cursor.setDate(1);
  cursor.setHours(0, 0, 0, 0);

  if (zoom === "quarter") {
    cursor.setMonth(Math.floor(cursor.getMonth() / 3) * 3);
    while (cursor.getTime() <= end) {
      const q = Math.floor(cursor.getMonth() / 3) + 1;
      ticks.push({ label: `Q${q} ${cursor.getFullYear()}` });
      cursor.setMonth(cursor.getMonth() + 3);
    }
  } else {
    while (cursor.getTime() <= end) {
      ticks.push({
        label: cursor.toLocaleDateString(undefined, { month: "short", year: "2-digit" }),
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  return ticks.length > 0 ? ticks : [{ label: "—" }];
}
