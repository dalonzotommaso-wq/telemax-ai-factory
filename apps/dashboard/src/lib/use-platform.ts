"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchSystemStatus, listProjects, type Project, type SystemStatus } from "./api";

export interface PlatformData {
  /** Live repository scan; `null` until loaded or when the API is unreachable. */
  status: SystemStatus | null;
  /** All projects; empty when the list could not be read. */
  projects: Project[];
  loading: boolean;
  error: boolean;
  reload: () => void;
}

/** Loads the platform status and the project list together (both live, no cache). */
export function usePlatform(): PlatformData {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(false);
    void (async () => {
      const [statusResult, projectsResult] = await Promise.allSettled([
        fetchSystemStatus(controller.signal),
        listProjects(),
      ]);
      if (!active) return;
      if (statusResult.status === "fulfilled") setStatus(statusResult.value);
      else setError(true);
      setProjects(projectsResult.status === "fulfilled" ? projectsResult.value : []);
      setLoading(false);
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { status, projects, loading, error, reload };
}
