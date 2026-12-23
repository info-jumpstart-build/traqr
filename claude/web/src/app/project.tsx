import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { useData } from "../data/store";
import type { Project } from "../data/types";

const STORAGE_KEY = "traqr.projectId";

interface ProjectContextValue {
  project: Project | null;
  projectId: number | null;
  setProjectId: (id: number) => void;
  projects: Project[];
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const data = useData();
  const [projectId, setProjectIdState] = useState<number | null>(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? Number(stored) : null;
  });

  // Once data arrives, make sure the selection points at a project that
  // actually exists (the stored id may be from a different dataset).
  useEffect(() => {
    if (data.project.length === 0) return;
    const exists = projectId != null && data.project.some((p) => p.id === projectId);
    if (!exists) setProjectIdState(data.project[0].id);
  }, [data.project, projectId]);

  const value = useMemo<ProjectContextValue>(() => {
    const setProjectId = (id: number) => {
      setProjectIdState(id);
      window.localStorage.setItem(STORAGE_KEY, String(id));
    };
    return {
      projectId,
      project: data.project.find((p) => p.id === projectId) ?? null,
      setProjectId,
      projects: data.project,
    };
  }, [data.project, projectId]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error("useProject must be used within a ProjectProvider");
  return ctx;
}
