"use client";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow, ProjectUsage } from "@/components/catalog/project-usage";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { projectsUsing } from "@/lib/catalog";
import { usePlatform } from "@/lib/use-platform";

export default function GeneratorsPage() {
  const { status, projects, loading, error, reload } = usePlatform();
  const generators = status?.generators ?? [];

  return (
    <PageShell
      title="Generators"
      description="Generator packages installed in the repository, read live from the API."
      loading={loading}
      error={error}
      onReload={reload}
      actions={
        <Link href="/projects/new" className={buttonVariants({ size: "sm" })}>
          <Plus className="h-4 w-4" />
          New project
        </Link>
      }
    >
      {generators.length === 0 ? (
        <EmptyState>No generator packages were found under packages/.</EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {generators.map((g) => {
            const pkg = status?.packages.find((p) => p.name === g.name);
            return (
              <Card key={g.name}>
                <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                  <div className="min-w-0 space-y-1.5">
                    <CardTitle className="break-words text-base">
                      <code>{g.name}</code>
                    </CardTitle>
                    <CardDescription>{pkg?.description || "No description."}</CardDescription>
                  </div>
                  {pkg && <Badge variant={pkg.built ? "online" : "muted"}>{pkg.state}</Badge>}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1">
                    <DetailRow label="Version">
                      <code>{g.version}</code>
                    </DetailRow>
                    <DetailRow label="Path">
                      <code>{g.path}</code>
                    </DetailRow>
                    <DetailRow label="Depends on">
                      {pkg && pkg.internalDependencies.length > 0
                        ? pkg.internalDependencies.join(", ")
                        : "—"}
                    </DetailRow>
                  </div>
                  <ProjectUsage projects={projectsUsing(projects, "generator", g.name)} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
