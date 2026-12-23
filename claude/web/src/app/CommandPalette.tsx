import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";

import { useData, useStore } from "../data/store";
import { searchTasks, taskKey } from "../data/selectors";
import { Icon, type IconName } from "../ui/Icon";
import { cx, Kbd } from "../ui/primitives";
import { StatusDot } from "../ui/domain";
import { useProject } from "./project";
import { useTheme } from "./theme";

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: IconName;
  group: string;
  run: () => void;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const data = useData();
  const navigate = useNavigate();
  const { projects, setProjectId } = useProject();
  const { toggle: toggleTheme } = useTheme();
  const { reload } = useStore();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      // Focus after the portal paints.
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = [
      { id: "nav-board", label: "Go to Board", icon: "board", group: "Navigate", run: () => navigate("/board") },
      { id: "nav-backlog", label: "Go to Backlog", icon: "backlog", group: "Navigate", run: () => navigate("/backlog") },
      { id: "nav-roadmap", label: "Go to Roadmap", icon: "roadmap", group: "Navigate", run: () => navigate("/roadmap") },
      { id: "nav-dash", label: "Go to Dashboard", icon: "dashboard", group: "Navigate", run: () => navigate("/") },
      { id: "nav-admin", label: "Go to Settings", icon: "settings", group: "Navigate", run: () => navigate("/admin/task_status") },
    ];

    const projectCmds: Command[] = projects.map((p) => ({
      id: `project-${p.id}`,
      label: `Switch to ${p.name}`,
      icon: "package",
      group: "Projects",
      run: () => {
        setProjectId(p.id);
        navigate("/board");
      },
    }));

    const actions: Command[] = [
      { id: "act-theme", label: "Toggle light / dark theme", icon: "moon", group: "Actions", run: toggleTheme },
      { id: "act-reload", label: "Reload data from the API", icon: "history", group: "Actions", run: reload },
    ];

    return [...nav, ...projectCmds, ...actions];
  }, [navigate, projects, setProjectId, toggleTheme, reload]);

  const matchedTasks = useMemo(() => searchTasks(data, query, 8), [data, query]);

  const matchedCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 8);
    return commands.filter((c) => c.label.toLowerCase().includes(q)).slice(0, 8);
  }, [commands, query]);

  // One flat list so arrow keys move through tasks and commands uniformly.
  const items = useMemo(() => {
    const taskItems = matchedTasks.map((t) => ({
      kind: "task" as const,
      id: `task-${t.id}`,
      task: t,
    }));
    const cmdItems = matchedCommands.map((c) => ({ kind: "command" as const, id: c.id, command: c }));
    return [...taskItems, ...cmdItems];
  }, [matchedTasks, matchedCommands]);

  useEffect(() => setCursor(0), [query]);

  if (!open) return null;

  function activate(index: number) {
    const item = items[index];
    if (!item) return;
    if (item.kind === "task") navigate(`/task/${item.task.id}`);
    else item.command.run();
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface-raised shadow-pop animate-scale-in"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-3.5">
          <Icon name="search" size={16} className="text-ink-subtle" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, items.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                activate(cursor);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Search issues or run a command…"
            className="h-12 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <Kbd>esc</Kbd>
        </div>

        <div className="max-h-[22rem] overflow-y-auto scroll-thin p-1.5">
          {items.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-subtle">
              No matches for “{query}”
            </p>
          )}

          {matchedTasks.length > 0 && <SectionLabel>Issues</SectionLabel>}
          {items.map((item, i) => {
            if (item.kind !== "task") return null;
            return (
              <button
                key={item.id}
                onMouseEnter={() => setCursor(i)}
                onClick={() => activate(i)}
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                  cursor === i ? "bg-accent/12" : "hover:bg-surface-hover",
                )}
              >
                <StatusDot statusId={item.task.status_id} />
                <span className="font-mono text-2xs text-ink-subtle">
                  {taskKey(data, item.task)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-ink">{item.task.title}</span>
              </button>
            );
          })}

          {matchedCommands.length > 0 && <SectionLabel>Commands</SectionLabel>}
          {items.map((item, i) => {
            if (item.kind !== "command") return null;
            return (
              <button
                key={item.id}
                onMouseEnter={() => setCursor(i)}
                onClick={() => activate(i)}
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors",
                  cursor === i ? "bg-accent/12" : "hover:bg-surface-hover",
                )}
              >
                <Icon name={item.command.icon} size={14} className="text-ink-subtle" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">
                  {item.command.label}
                </span>
                <span className="text-2xs text-ink-subtle">{item.command.group}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 border-t border-line px-3.5 py-2 text-2xs text-ink-subtle">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> navigate
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> open
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 pb-1 pt-2 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
      {children}
    </div>
  );
}
