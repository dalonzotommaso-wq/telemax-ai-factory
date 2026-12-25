"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow, ProjectUsage } from "@/components/catalog/project-usage";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { projectsUsing } from "@/lib/catalog";
import { usePlatform } from "@/lib/use-platform";

export default function KnowledgePage() {
  const { status, projects, loading, error, reload } = usePlatform();
  const packs = status?.knowledgePacks ?? [];
  const engine = status?.packages.find((p) => p.name === "@telemax/knowledge");

  return (
    <PageShell
      title="Knowledge"
      description="Knowledge Engine and the knowledge packs available to projects."
      loading={loading}
      error={error}
      onReload={reload}
    >
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Engine</CardTitle>
          <CardDescription>
            {engine?.description || "Infrastructure package that loads knowledge packs."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {engine ? (
            <>
              <DetailRow label="Package">
                <code>{engine.name}</code>
              </DetailRow>
              <DetailRow label="Version">
                <code>{engine.version}</code>
              </DetailRow>
              <DetailRow label="Build">{engine.state}</DetailRow>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">@telemax/knowledge is not installed.</p>
          )}
        </CardContent>
      </Card>

      {packs.length === 0 ? (
        <EmptyState>No knowledge packs are installed.</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packs.map((k) => (
            <Card key={k.name}>
              <CardHeader>
                <CardTitle className="break-words text-base">
                  <code>{k.name}</code>
                </CardTitle>
                <CardDescription>Knowledge pack</CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectUsage projects={projectsUsing(projects, "knowledgePack", k.name)} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
