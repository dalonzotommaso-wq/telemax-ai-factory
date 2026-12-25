import Link from "next/link";
import { StatusBadge } from "@/components/projects/status-badge";
import type { Project } from "@/lib/api";

/** Lists the projects that use a module, each linking to its generation page. */
export function ProjectUsage({ projects }: { projects: readonly Project[] }) {
  if (projects.length === 0) {
    return <p className="text-sm text-muted-foreground">Not used by any project yet.</p>;
  }
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Used by {projects.length} {projects.length === 1 ? "project" : "projects"}
      </p>
      <ul className="space-y-1 text-sm">
        {projects.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3">
            <Link href={`/projects/${p.id}/generation`} className="truncate hover:underline">
              {p.name}
            </Link>
            <StatusBadge status={p.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A label / value row used inside detail cards. */
export function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 break-words text-right">{children}</span>
    </div>
  );
}
