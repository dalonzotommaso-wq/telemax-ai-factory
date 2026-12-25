import type { GenerationLog, Project, SystemPackage } from "./api";

/** Project fields that reference a platform module by name. */
export type ModuleField = "generator" | "knowledgePack" | "aiProvider" | "workflow";

/** Projects whose `field` references `name` (empty names never match). */
export function projectsUsing(
  projects: readonly Project[],
  field: ModuleField,
  name: string,
): Project[] {
  if (name === "") return [];
  return projects.filter((p) => p[field] === name);
}

/** Count of projects per distinct non-empty value of `field`. */
export function countByField(
  projects: readonly Project[],
  field: ModuleField,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of projects) {
    const value = p[field];
    if (value === "") continue;
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

/** Workspace packages that list `name` among their internal dependencies. */
export function dependentsOf(packages: readonly SystemPackage[], name: string): string[] {
  return packages.filter((p) => p.internalDependencies.includes(name)).map((p) => p.name);
}

/** Case-insensitive match on package name, description and dependencies. */
export function filterPackages(packages: readonly SystemPackage[], q: string): SystemPackage[] {
  const needle = q.trim().toLowerCase();
  if (needle === "") return [...packages];
  return packages.filter(
    (p) =>
      p.name.toLowerCase().includes(needle) ||
      p.description.toLowerCase().includes(needle) ||
      p.internalDependencies.some((d) => d.toLowerCase().includes(needle)),
  );
}

/** A generation log line tagged with the project it belongs to. */
export interface LogEntry extends GenerationLog {
  projectId: number;
  projectName: string;
}

/** Flatten per-project logs into one list, newest first. */
export function mergeLogs(
  groups: readonly { project: Pick<Project, "id" | "name">; logs: readonly GenerationLog[] }[],
): LogEntry[] {
  const entries: LogEntry[] = [];
  for (const { project, logs } of groups) {
    for (const log of logs) {
      entries.push({ ...log, projectId: project.id, projectName: project.name });
    }
  }
  entries.sort((a, b) => b.ts.localeCompare(a.ts) || b.id - a.id);
  return entries;
}

export interface LogFilter {
  level: "all" | GenerationLog["level"];
  /** `null` means every project. */
  projectId: number | null;
  q: string;
}

export function filterLogs(entries: readonly LogEntry[], filter: LogFilter): LogEntry[] {
  const needle = filter.q.trim().toLowerCase();
  return entries.filter(
    (e) =>
      (filter.level === "all" || e.level === filter.level) &&
      (filter.projectId === null || e.projectId === filter.projectId) &&
      (needle === "" ||
        e.message.toLowerCase().includes(needle) ||
        e.phase.toLowerCase().includes(needle)),
  );
}

/** Human-readable uptime, e.g. `2h 5m` or `42s`. */
export function formatUptime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${total % 60}s`;
  return `${total}s`;
}
