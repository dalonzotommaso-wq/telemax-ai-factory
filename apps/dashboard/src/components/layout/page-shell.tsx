import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface PageShellProps {
  title: string;
  description: string;
  /** Shows the "API unreachable" card instead of the children. */
  error?: boolean;
  /** Shows a loading line instead of the children. */
  loading?: boolean;
  onReload?: () => void;
  actions?: ReactNode;
  children?: ReactNode;
}

/** Shared page frame: heading, reload action and the loading / API-down states. */
export function PageShell({
  title,
  description,
  error = false,
  loading = false,
  onReload,
  actions,
  children,
}: PageShellProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {onReload && (
            <Button variant="outline" size="sm" onClick={onReload} disabled={loading}>
              <RefreshCw className="h-4 w-4" />
              Reload
            </Button>
          )}
        </div>
      </div>
      {error ? (
        <Card>
          <CardHeader>
            <CardTitle>API unreachable</CardTitle>
            <CardDescription>
              Could not read the platform status. Start the API and reload.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        children
      )}
    </div>
  );
}

/** Dashed empty-state box used when a list has nothing to show. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">
      {children}
    </div>
  );
}
