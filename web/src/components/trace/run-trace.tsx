"use client";

import { useCallback, useState } from "react";

import type { RunStep } from "@/lib/api/models";
import type { Graph } from "@/lib/graph/types";
import { buildTrace, type Trace } from "@/lib/trace/overlay";

import { PathCanvas } from "./path-canvas";
import { TraceView } from "./trace-view";

// The run's steps with, above them, the flow drawn with the path they took.
export function RunTrace({ runId, graph, note }: { runId: string; graph: Graph | null; note: string | null }) {
  const [trace, setTrace] = useState<Trace | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const showPath = useCallback((steps: RunStep[]) => setTrace(buildTrace(steps)), []);

  return (
    <div className="flex flex-col gap-4">
      {graph && <PathCanvas graph={graph} trace={trace} selected={selected} onSelect={setSelected} />}
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
      <TraceView runId={runId} onSteps={showPath} onSelectNode={setSelected} focusNode={selected} />
    </div>
  );
}
