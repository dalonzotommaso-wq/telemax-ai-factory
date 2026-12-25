import { describe, expect, it } from "vitest";
import {
  countByField,
  dependentsOf,
  filterLogs,
  filterPackages,
  formatUptime,
  mergeLogs,
  projectsUsing,
} from "./catalog";
import type { GenerationLog, Project, SystemPackage } from "./api";

function project(over: Partial<Project>): Project {
  return {
    id: 1,
    uuid: "u",
    slug: "sample",
    name: "Sample",
    description: "",
    client: "",
    category: "",
    type: "react",
    stack: "",
    generator: "",
    workflow: "",
    knowledgePack: "",
    aiProvider: "",
    version: "0.1.0",
    status: "draft",
    workspace: "workspace/sample",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...over,
  };
}

function pkg(over: Partial<SystemPackage>): SystemPackage {
  return {
    name: "@telemax/core",
    version: "0.1.0",
    private: false,
    path: "core",
    description: "",
    kind: "package",
    internalDependencies: [],
    externalDependencies: [],
    publicApi: "",
    built: true,
    state: "built",
    ...over,
  };
}

function log(over: Partial<GenerationLog>): GenerationLog {
  return {
    id: 1,
    generationId: 1,
    ts: "2026-01-01T00:00:00.000Z",
    level: "info",
    phase: "render",
    message: "ok",
    ...over,
  };
}

describe("project usage", () => {
  const projects = [
    project({ id: 1, generator: "@telemax/generator-wordpress" }),
    project({ id: 2, generator: "@telemax/generator-wordpress", aiProvider: "stub" }),
    project({ id: 3, generator: "@telemax/generator-landing" }),
    project({ id: 4 }),
  ];

  it("finds the projects that reference a module", () => {
    expect(
      projectsUsing(projects, "generator", "@telemax/generator-wordpress").map((p) => p.id),
    ).toEqual([1, 2]);
  });

  it("never matches the empty name", () => {
    expect(projectsUsing(projects, "aiProvider", "")).toEqual([]);
  });

  it("counts projects per value and skips unset fields", () => {
    expect(countByField(projects, "generator")).toEqual({
      "@telemax/generator-wordpress": 2,
      "@telemax/generator-landing": 1,
    });
    expect(countByField(projects, "aiProvider")).toEqual({ stub: 1 });
  });
});

describe("packages", () => {
  const packages = [
    pkg({ name: "@telemax/core", description: "Kernel" }),
    pkg({ name: "@telemax/knowledge", internalDependencies: ["@telemax/core"] }),
    pkg({ name: "@telemax/ai", internalDependencies: ["@telemax/core", "@telemax/knowledge"] }),
  ];

  it("lists dependents of a package", () => {
    expect(dependentsOf(packages, "@telemax/core")).toEqual(["@telemax/knowledge", "@telemax/ai"]);
    expect(dependentsOf(packages, "@telemax/ai")).toEqual([]);
  });

  it("filters by name, description and dependency", () => {
    expect(filterPackages(packages, "  ").length).toBe(3);
    expect(filterPackages(packages, "KERNEL").map((p) => p.name)).toEqual(["@telemax/core"]);
    expect(filterPackages(packages, "knowledge").map((p) => p.name)).toEqual([
      "@telemax/knowledge",
      "@telemax/ai",
    ]);
  });
});

describe("logs", () => {
  const entries = mergeLogs([
    {
      project: { id: 1, name: "Alpha" },
      logs: [
        log({ id: 1, ts: "2026-01-01T10:00:00.000Z", message: "start" }),
        log({ id: 2, ts: "2026-01-03T10:00:00.000Z", level: "error", message: "boom" }),
      ],
    },
    {
      project: { id: 2, name: "Beta" },
      logs: [log({ id: 3, ts: "2026-01-02T10:00:00.000Z", phase: "write" })],
    },
  ]);

  it("merges newest first and tags each line with its project", () => {
    expect(entries.map((e) => e.id)).toEqual([2, 3, 1]);
    expect(entries[1]?.projectName).toBe("Beta");
  });

  it("filters by level, project and text", () => {
    expect(filterLogs(entries, { level: "error", projectId: null, q: "" }).length).toBe(1);
    expect(filterLogs(entries, { level: "all", projectId: 1, q: "" }).map((e) => e.id)).toEqual([
      2, 1,
    ]);
    expect(filterLogs(entries, { level: "all", projectId: null, q: "WRITE" }).length).toBe(1);
  });
});

describe("formatUptime", () => {
  it("picks the two most significant units", () => {
    expect(formatUptime(42.9)).toBe("42s");
    expect(formatUptime(125)).toBe("2m 5s");
    expect(formatUptime(7500)).toBe("2h 5m");
    expect(formatUptime(90000)).toBe("1d 1h");
    expect(formatUptime(-5)).toBe("0s");
  });
});
