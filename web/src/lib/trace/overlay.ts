import type { RunStep } from "@/lib/api/models";

export interface NodeTrace {
  // 1-based position of the node's first execution in the run.
  order: number;
  count: number;
  failed: boolean;
  durationMs: number;
}

export interface Trace {
  nodes: ReadonlyMap<string, NodeTrace>;
  // "nodeId:handle" for every branch a condition took.
  branches: ReadonlySet<string>;
}

export function buildTrace(steps: RunStep[]): Trace {
  const nodes = new Map<string, NodeTrace>();
  const branches = new Set<string>();
  for (const step of steps) {
    if (step.kind !== "node" || !step.node_id) continue;
    const seen = nodes.get(step.node_id);
    nodes.set(step.node_id, {
      order: seen?.order ?? nodes.size + 1,
      count: (seen?.count ?? 0) + 1,
      failed: (seen?.failed ?? false) || step.status === "failed",
      durationMs: (seen?.durationMs ?? 0) + step.duration_ms,
    });
    const output = step.output;
    if (step.node_type === "condition" && typeof output === "object" && output !== null) {
      const result = (output as Record<string, unknown>).result;
      if (typeof result === "boolean") branches.add(`${step.node_id}:${result}`);
    }
  }
  return { nodes, branches };
}

export function edgeTaken(
  edge: { source: string; target: string; sourceHandle?: string | null },
  trace: Trace,
): boolean {
  if (!trace.nodes.has(edge.source) || !trace.nodes.has(edge.target)) return false;
  return !edge.sourceHandle || trace.branches.has(`${edge.source}:${edge.sourceHandle}`);
}
