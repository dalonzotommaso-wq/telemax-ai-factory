"use client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectUsage } from "@/components/catalog/project-usage";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { projectsUsing } from "@/lib/catalog";
import { usePlatform } from "@/lib/use-platform";

export default function AIProvidersPage() {
  const { status, projects, loading, error, reload } = usePlatform();
  const providers = status?.aiProviders ?? [];
  const implemented = providers.filter((p) => p.implemented).length;

  return (
    <PageShell
      title="AI Providers"
      description="Providers registered in @telemax/ai, read live from the API."
      loading={loading}
      error={error}
      onReload={reload}
    >
      {providers.length === 0 ? (
        <EmptyState>No AI providers were detected in @telemax/ai.</EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {implemented} of {providers.length} providers have a real implementation. Stub providers
            return placeholder output and make no network calls.
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {providers.map((p) => (
              <Card key={p.name}>
                <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                  <div className="min-w-0 space-y-1.5">
                    <CardTitle className="break-words text-base">
                      <code>{p.name}</code>
                    </CardTitle>
                    <CardDescription>
                      {p.implemented ? "Implemented provider" : "Stub — not implemented"}
                    </CardDescription>
                  </div>
                  <Badge variant={p.implemented ? "online" : "muted"}>
                    {p.implemented ? "ready" : "stub"}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <ProjectUsage projects={projectsUsing(projects, "aiProvider", p.name)} />
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}
