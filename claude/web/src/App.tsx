import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "./app/AppShell";
import { ProjectProvider } from "./app/project";
import { ThemeProvider } from "./app/theme";
import { StoreProvider, useStore } from "./data/store";
import { AdminPage } from "./pages/Admin";
import { BacklogPage } from "./pages/Backlog";
import { BoardPage } from "./pages/Board";
import { DashboardPage } from "./pages/Dashboard";
import { RoadmapPage } from "./pages/Roadmap";
import { TaskDetailPage } from "./pages/TaskDetail";

export default function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <ProjectProvider>
          <Gate>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<DashboardPage />} />
                <Route path="board" element={<BoardPage />} />
                <Route path="backlog" element={<BacklogPage />} />
                <Route path="roadmap" element={<RoadmapPage />} />
                <Route path="task/:taskId" element={<TaskDetailPage />} />
                <Route path="admin" element={<Navigate to="/admin/task_status" replace />} />
                <Route path="admin/:table" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Gate>
        </ProjectProvider>
      </StoreProvider>
    </ThemeProvider>
  );
}

/** Holds the app back until the first load settles, to avoid a layout flash. */
function Gate({ children }: { children: React.ReactNode }) {
  const { mode } = useStore();
  if (mode === "loading") return <BootScreen />;
  return <>{children}</>;
}

function BootScreen() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-canvas">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-ink">
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <p className="text-sm text-ink-muted">Loading Traqr…</p>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-surface-sunken">
        <div className="h-full w-1/3 animate-shimmer rounded-full bg-accent" />
      </div>
    </div>
  );
}
