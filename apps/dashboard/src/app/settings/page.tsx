"use client";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow } from "@/components/catalog/project-usage";
import { PageShell } from "@/components/layout/page-shell";
import {
  API_URL,
  fetchHealth,
  fetchSystemStatus,
  fetchVersion,
  type HealthResponse,
  type SystemStatus,
  type VersionInfo,
} from "@/lib/api";
import { formatUptime } from "@/lib/catalog";

interface SettingsData {
  health: HealthResponse | null;
  version: VersionInfo | null;
  status: SystemStatus | null;
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setData(null);
    void (async () => {
      const [health, version, status] = await Promise.allSettled([
        fetchHealth(controller.signal),
        fetchVersion(controller.signal),
        fetchSystemStatus(controller.signal),
      ]);
      if (!active) return;
      setData({
        health: health.status === "fulfilled" ? health.value : null,
        version: version.status === "fulfilled" ? version.value : null,
        status: status.status === "fulfilled" ? status.value : null,
      });
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const online = data?.health !== null && data?.health !== undefined;
  const repository = data?.status?.repository;

  return (
    <PageShell
      title="Settings"
      description="Connection and platform configuration. Values are read-only and come from the running API."
      loading={data === null}
      onReload={reload}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
            <div className="space-y-1.5">
              <CardTitle>API connection</CardTitle>
              <CardDescription>
                Set with the NEXT_PUBLIC_API_URL environment variable at build time.
              </CardDescription>
            </div>
            <Badge variant={online ? "online" : "offline"}>{online ? "online" : "offline"}</Badge>
          </CardHeader>
          <CardContent className="space-y-1">
            <DetailRow label="Base URL">
              <code>{API_URL}</code>
            </DetailRow>
            <DetailRow label="Uptime">
              {data?.health ? formatUptime(data.health.uptime) : "—"}
            </DetailRow>
            <DetailRow label="API reference">
              <a
                href={`${API_URL}/docs`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                Swagger UI
              </a>
            </DetailRow>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API service</CardTitle>
            <CardDescription>Service version and runtime reported by /version.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            <DetailRow label="Service">
              <code>{data?.version?.name ?? "—"}</code>
            </DetailRow>
            <DetailRow label="Version">
              <code>{data?.version?.version ?? "—"}</code>
            </DetailRow>
            <DetailRow label="Node">
              <code>{data?.version?.node ?? "—"}</code>
            </DetailRow>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Repository</CardTitle>
            <CardDescription>
              {repository?.description || "Monorepo the API is running from."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            <DetailRow label="Name">
              <code>{repository?.name ?? "—"}</code>
            </DetailRow>
            <DetailRow label="Version">
              <code>{repository?.version ?? "—"}</code>
            </DetailRow>
            <DetailRow label="Root">
              <code>{repository?.root ?? "—"}</code>
            </DetailRow>
            <DetailRow label="Turbo tasks">{repository?.turboTasks.join(", ") || "—"}</DetailRow>
            <DetailRow label="Endpoints">{data?.status?.counts.endpoints ?? "—"}</DetailRow>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
