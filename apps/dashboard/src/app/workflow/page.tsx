"use client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow, ProjectUsage } from "@/components/catalog/project-usage";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { countByField, dependentsOf, projectsUsing } from "@/lib/catalog";
import { usePlatform } from "@/lib/use-platform";

export default function WorkflowPage() {
  const { status, projects, loading, error, reload } = usePlatform();
  const workflow = status?.workflow ?? null;
  const packages = status?.packages ?? [];
  const pkg = workflow ? packages.find((p) => p.name === workflow.package) : undefined;
  const names = Object.keys(countByField(projects, "workflow")).sort();

  return (
    <PageShell
      title="Workflow"
      description="Workflow Engine and the workflows assigned to projects."
      loading={loading}
      error={error}
      onReload={reload}
    >
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>Workflow Engine</CardTitle>
            <CardDescription>
              {pkg?.description || "Step orchestration over knowledge, prompt and AI."}
            </CardDescription>
          </div>
          {pkg && <Badge variant={pkg.built ? "online" : "muted"}>{pkg.state}</Badge>}
        </CardHeader>
        <CardContent className="space-y-1">
          {workflow ? (
            <>
              <DetailRow label="Package">
                <code>{workflow.package}</code>
              </DetailRow>
              <DetailRow label="Version">
                <code>{workflow.version}</code>
              </DetailRow>
              <DetailRow label="Depends on">
                {pkg && pkg.internalDependencies.length > 0
                  ? pkg.internalDependencies.join(", ")
                  : "—"}
              </DetailRow>
              <DetailRow label="Used by">
                {dependentsOf(packages, workflow.package).join(", ") || "—"}
              </DetailRow>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">The workflow engine is not installed.</p>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Workflows in use</h2>
        {names.length === 0 ? (
          <EmptyState>No project has a workflow assigned.</EmptyState>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {names.map((name) => (
              <Card key={name}>
                <CardHeader>
                  <CardTitle className="break-words text-base">
                    <code>{name}</code>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ProjectUsage projects={projectsUsing(projects, "workflow", name)} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
