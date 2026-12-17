import { describe, expect, it } from "vitest";

import type { RunStep } from "@/lib/api/models";

import { buildTrace, edgeTaken } from "./overlay";

function step(over: Partial<RunStep> & { id: string }): RunStep {
  return {
    parent_id: null,
    kind: "node",
    node_id: over.id,
    node_type: "assign",
    name: over.id,
    status: "ok",
    error: null,
    start_offset_ms: 0,
    duration_ms: 2,
    input: null,
    output: null,
    ...over,
  };
}

describe("buildTrace", () => {
  it("numbers nodes by first execution and counts repeats", () => {
    const trace = buildTrace([step({ id: "a" }), step({ id: "b" }), step({ id: "a", duration_ms: 3 })]);
    expect(trace.nodes.get("a")).toEqual({ order: 1, count: 2, failed: false, durationMs: 5 });
    expect(trace.nodes.get("b")?.order).toBe(2);
  });

  it("ignores steps that are not nodes", () => {
    const trace = buildTrace([step({ id: "a" }), step({ id: "llm", kind: "llm", node_id: null })]);
    expect([...trace.nodes.keys()]).toEqual(["a"]);
  });

  it("marks a node failed when any execution failed", () => {
    const trace = buildTrace([step({ id: "a", status: "failed" })]);
    expect(trace.nodes.get("a")?.failed).toBe(true);
  });
});

describe("edgeTaken", () => {
  const trace = buildTrace([
    step({ id: "start" }),
    step({ id: "check", node_type: "condition", output: { result: true } }),
    step({ id: "yes" }),
    step({ id: "end" }),
  ]);

  it("follows the branch the condition took", () => {
    expect(edgeTaken({ source: "check", target: "yes", sourceHandle: "true" }, trace)).toBe(true);
    expect(edgeTaken({ source: "check", target: "end", sourceHandle: "false" }, trace)).toBe(false);
  });

  it("needs both ends executed", () => {
    expect(edgeTaken({ source: "start", target: "check" }, trace)).toBe(true);
    expect(edgeTaken({ source: "yes", target: "missing" }, trace)).toBe(false);
  });
});
