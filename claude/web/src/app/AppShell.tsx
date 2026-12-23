import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useData, useStore } from "../data/store";
import { memberInitials, memberName, projectPrefix } from "../data/selectors";
import { Icon, type IconName } from "../ui/Icon";
import { Avatar, Badge, cx, IconButton, Kbd, Menu, MenuItem, MenuLabel, MenuSeparator } from "../ui/primitives";
import { CommandPalette } from "./CommandPalette";
import { useProject } from "./project";
import { useTheme } from "./theme";

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: "/", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/board", label: "Board", icon: "board" },
  { to: "/backlog", label: "Backlog", icon: "backlog" },
  { to: "/roadmap", label: "Roadmap", icon: "roadmap" },
];

const ADMIN_LINKS: { to: string; label: string }[] = [
  { to: "/admin/task_status", label: "Statuses" },
  { to: "/admin/priority", label: "Priorities" },
  { to: "/admin/label", label: "Labels" },
  { to: "/admin/link_type", label: "Link types" },
  { to: "/admin/role", label: "Roles" },
  { to: "/admin/team", label: "Teams" },
  { to: "/admin/member", label: "Members" },
  { to: "/admin/component", label: "Components" },
  { to: "/admin/version", label: "Versions" },
];

export function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Cmd/Ctrl+K anywhere opens search; "/" opens it when not already typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-full overflow-hidden bg-canvas">
      <Sidebar open={sidebarOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
        />
        <OfflineBanner />
        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

// --- Sidebar ---------------------------------------------------------------

function Sidebar({ open }: { open: boolean }) {
  const { project, projects, setProjectId } = useProject();
  const data = useData();

  return (
    <aside
      className={cx(
        "flex shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200",
        open ? "w-60" : "w-0 overflow-hidden",
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b border-line px-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-ink">
          <Icon name="check" size={16} strokeWidth={3} />
        </span>
        <span className="text-sm font-semibold tracking-tight text-ink">Traqr</span>
      </div>

      {/* Project switcher */}
      <div className="p-2">
        <Menu
          width="w-56"
          trigger={({ toggle }) => (
            <button
              type="button"
              onClick={toggle}
              className="flex w-full items-center gap-2 rounded-lg border border-line bg-surface-sunken px-2 py-2 text-left transition-colors hover:bg-surface-hover"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/15 font-mono text-[10px] font-bold text-accent">
                {project ? projectPrefix(project.name) : "—"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">
                  {project?.name ?? "No project"}
                </span>
                <span className="block truncate text-2xs text-ink-subtle">
                  {data.task.filter((t) => t.project_id === project?.id).length} issues
                </span>
              </span>
              <Icon name="chevron-down" size={13} className="text-ink-subtle" />
            </button>
          )}
        >
          <MenuLabel>Projects</MenuLabel>
          {projects.map((p) => (
            <MenuItem
              key={p.id}
              icon="package"
              selected={p.id === project?.id}
              onClick={() => setProjectId(p.id)}
            >
              {p.name}
            </MenuItem>
          ))}
        </Menu>
      </div>

      <nav className="flex-1 overflow-y-auto scroll-thin px-2 pb-3">
        <div className="space-y-0.5">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-accent/12 text-accent"
                    : "text-ink-muted hover:bg-surface-hover hover:text-ink",
                )
              }
            >
              <Icon name={item.icon} size={15} />
              {item.label}
            </NavLink>
          ))}
        </div>

        <SidebarSection label="Epics" />
        <div className="space-y-0.5">
          {data.epic
            .filter((e) => e.project_id === project?.id)
            .slice(0, 6)
            .map((epic) => (
              <NavLink
                key={epic.id}
                to={`/backlog?epic=${epic.id}`}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-sm"
                  style={{ backgroundColor: epic.color ?? "#6b7280" }}
                />
                <span className="truncate">{epic.name}</span>
              </NavLink>
            ))}
        </div>

        <SidebarSection label="Settings" />
        <div className="space-y-0.5">
          {ADMIN_LINKS.slice(0, 4).map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                  isActive
                    ? "bg-accent/12 text-accent"
                    : "text-ink-muted hover:bg-surface-hover hover:text-ink",
                )
              }
            >
              <Icon name="settings" size={15} />
              {l.label}
            </NavLink>
          ))}
          <NavLink
            to="/admin/team"
            className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <Icon name="users" size={15} />
            All settings
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}

function SidebarSection({ label }: { label: string }) {
  return (
    <div className="px-2 pb-1 pt-4 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">
      {label}
    </div>
  );
}

// --- Top bar ---------------------------------------------------------------

function TopBar({
  onOpenPalette,
  onToggleSidebar,
}: {
  onOpenPalette: () => void;
  onToggleSidebar: () => void;
}) {
  const { theme, toggle } = useTheme();
  const { currentUserId, setCurrentUserId, mode } = useStore();
  const data = useData();
  const navigate = useNavigate();
  const me = data.member.find((m) => m.id === currentUserId);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
      <IconButton icon="sidebar" label="Toggle sidebar" size="sm" onClick={onToggleSidebar} />

      <button
        type="button"
        onClick={onOpenPalette}
        className="group flex h-8 w-full max-w-sm items-center gap-2 rounded-md border border-line bg-surface-sunken px-2.5 text-left transition-colors hover:border-line-strong"
      >
        <Icon name="search" size={14} className="text-ink-subtle" />
        <span className="flex-1 text-[13px] text-ink-subtle">Search issues…</span>
        <Kbd>⌘K</Kbd>
      </button>

      <div className="flex-1" />

      {mode === "live" && (
        <Badge tone="success">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Live
        </Badge>
      )}

      <IconButton
        icon={theme === "dark" ? "sun" : "moon"}
        label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        size="sm"
        onClick={toggle}
      />

      <Menu
        align="right"
        trigger={({ toggle: t }) => (
          <button type="button" onClick={t} className="rounded-full transition-opacity hover:opacity-80">
            <Avatar
              initials={memberInitials(me)}
              name={memberName(me)}
              seed={me?.id ?? 0}
              size="md"
            />
          </button>
        )}
      >
        <MenuLabel>Signed in as</MenuLabel>
        <div className="px-2 pb-2 pt-0.5">
          <p className="truncate text-sm font-medium text-ink">{memberName(me)}</p>
          <p className="truncate text-2xs text-ink-subtle">{me?.email}</p>
        </div>
        <MenuSeparator />
        <MenuLabel>Switch user</MenuLabel>
        {data.member.slice(0, 8).map((m) => (
          <MenuItem
            key={m.id}
            selected={m.id === currentUserId}
            onClick={() => setCurrentUserId(m.id)}
          >
            {memberName(m)}
          </MenuItem>
        ))}
        <MenuSeparator />
        <MenuItem icon="settings" onClick={() => navigate("/admin/member")}>
          Manage members
        </MenuItem>
      </Menu>
    </header>
  );
}

// --- Offline banner --------------------------------------------------------

function OfflineBanner() {
  const { mode, offlineReason, reload } = useStore();
  const [dismissed, setDismissed] = useState(false);

  if (mode !== "offline" || dismissed) return null;

  return (
    <div className="flex items-start gap-2.5 border-b border-warning/25 bg-warning/10 px-4 py-2 text-xs text-ink">
      <Icon name="alert" size={14} className="mt-0.5 shrink-0 text-warning" />
      <div className="min-w-0 flex-1">
        <p>
          <strong className="font-medium">Demo mode — not connected to the API.</strong> Showing the
          bundled sample dataset; changes stay in this browser tab.
        </p>
        {offlineReason && <p className="mt-0.5 text-ink-muted">{offlineReason}</p>}
      </div>
      <button
        type="button"
        onClick={reload}
        className="shrink-0 rounded px-1.5 py-0.5 font-medium text-warning hover:bg-warning/10"
      >
        Retry
      </button>
      <IconButton icon="close" label="Dismiss" size="sm" onClick={() => setDismissed(true)} />
    </div>
  );
}
