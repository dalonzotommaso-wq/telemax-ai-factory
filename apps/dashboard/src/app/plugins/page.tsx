"use client";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DetailRow } from "@/components/catalog/project-usage";
import { EmptyState, PageShell } from "@/components/layout/page-shell";
import { dependentsOf, filterPackages } from "@/lib/catalog";
import { usePlatform } from "@/lib/use-platform";

export default function PluginsPage() {
  const { status, loading, error, reload } = usePlatform();
  const [q, setQ] = useState("");
  const packages = useMemo(() => status?.packages ?? [], [status]);
  const visible = useMemo(() => filterPackages(packages, q), [packages, q]);

  return (
    <PageShell
      title="Plugins"
      description="Workspace packages that plug into the core, with their dependency graph."
      loading={loading}
      error={error}
      onReload={reload}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search packages…"
          aria-label="Search packages"
          className="max-w-sm"
        />
        <span className="text-sm text-muted-foreground">
          {visible.length} of {packages.length} packages
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState>No package matches the search.</EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((p) => {
            const dependents = dependentsOf(packages, p.name);
            return (
              <Card key={p.name}>
                <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                  <div className="min-w-0 space-y-1.5">
                    <CardTitle className="break-words text-base">
                      <code>{p.name}</code>{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        v{p.version}
                      </span>
                    </CardTitle>
                    <CardDescription>{p.description || "No description."}</CardDescription>
                  </div>
                  <Badge variant={p.built ? "online" : "muted"}>{p.state}</Badge>
                </CardHeader>
                <CardContent className="space-y-1">
                  <DetailRow label="Path">
                    <code>{p.path}</code>
                  </DetailRow>
                  <DetailRow label="Public API">{p.publicApi || "—"}</DetailRow>
                  <DetailRow label="Depends on">
                    {p.internalDependencies.join(", ") || "—"}
                  </DetailRow>
                  <DetailRow label="Used by">{dependents.join(", ") || "—"}</DetailRow>
                  <DetailRow label="External deps">{p.externalDependencies.length}</DetailRow>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
