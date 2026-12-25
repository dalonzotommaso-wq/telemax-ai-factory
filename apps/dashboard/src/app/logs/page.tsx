"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { fetchGenerationLogs, listProjects, type Project } from "@/lib/api";
import { filterLogs, mergeLogs, type LogEntry, type LogFilter } from "@/lib/catalog";

export default function LogsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [failed, setFailed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);
  const [filter, setFilter] = useState<LogFilter>({ level: "all", projectId: null, q: "" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(false);
    void (async () => {
      try {
        const list = await listProjects();
        const results = await Promise.allSettled(
          list.map((p) => fetchGenerationLogs(p.id, controller.signal)),
        );
        if (!active) return;
        const groups = list.map((project, i) => {
          const result = results[i];
          return { project, logs: result?.status === "fulfilled" ? result.value : [] };
        });
        setProjects(list);
        setEntries(mergeLogs(groups));
        setFailed(results.filter((r) => r.status === "rejected").length);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const visible = useMemo(() => filterLogs(entries, filter), [entries, filter]);

  return (
    <PageShell
      title="Logs"
      description="Log lines from the latest generation of every project, newest first."
      loading={loading}
      error={error}
      onReload={reload}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_10rem]">
        <Input
          value={filter.q}
          onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))}
          placeholder="Search message or phase…"
          aria-label="Search logs"
        />
        <Select
          aria-label="Project"
          value={filter.projectId === null ? "" : String(filter.projectId)}
          onChange={(e) =>
            setFilter((f) => ({
              ...f,
              projectId: e.target.value === "" ? null : Number(e.target.value),
            }))
          }
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Level"
          value={filter.level}
          onChange={(e) =>
            setFilter((f) => ({ ...f, level: e.target.value as LogFilter["level"] }))
          }
        >
          <option value="all">All levels</option>
          <option value="info">Info</option>
          <option value="error">Error</option>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">
        {visible.length} of {entries.length} lines
        {failed > 0 && ` · logs of ${failed} project(s) could not be read`}
      </p>

      {entries.length === 0 ? (
        <EmptyState>No generation has run yet. Generate a project to see its logs here.</EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState>No log line matches the filters.</EmptyState>
      ) : (
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {visible.map((e) => (
              <div
                key={`${e.projectId}-${e.id}`}
                className="grid gap-x-3 gap-y-1 px-4 py-2 text-sm sm:grid-cols-[11rem_4rem_10rem_1fr]"
              >
                <time className="font-mono text-xs text-muted-foreground" dateTime={e.ts}>
                  {new Date(e.ts).toLocaleString()}
                </time>
                <span>
                  <Badge variant={e.level === "error" ? "offline" : "muted"}>{e.level}</Badge>
                </span>
                <Link
                  href={`/projects/${e.projectId}/generation`}
                  className="truncate hover:underline"
                >
                  {e.projectName}
                </Link>
                <span className="min-w-0 break-words">
                  <code className="text-xs text-muted-foreground">{e.phase}</code> {e.message}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
