"use client";

import { Background, Controls, Handle, type Node, type NodeProps, Position, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTheme } from "next-themes";
import { useMemo } from "react";

import { toReactFlow } from "@/lib/graph/convert";
import { NODE_ICONS } from "@/lib/graph/node-icons";
import { NODE_SPECS } from "@/lib/graph/nodes";
import type { Graph, NodeType } from "@/lib/graph/types";
import { type NodeTrace, type Trace, edgeTaken } from "@/lib/trace/overlay";
import { formatStepDuration } from "@/lib/trace/tree";
import { cn } from "@/lib/utils";

import { TraceBadge, traceNodeClass } from "./node-trace";

type PathData = { name: string; ran?: NodeTrace; tracing: boolean };
type PathNode = Node<PathData, NodeType>;

const HIDDEN_HANDLE = { opacity: 0 };

function PathNodeView({ type, data, selected }: NodeProps<PathNode>) {
  const spec = NODE_SPECS[type as NodeType];
  const Icon = NODE_ICONS[type as NodeType];
  const skipped = data.tracing && !data.ran;
  return (
    <div
      className={cn(
        "relative w-52 rounded-xl border bg-card px-3 py-2.5 text-card-foreground shadow-sm",
        selected && "ring-2 ring-ring",
        traceNodeClass(data.ran, skipped),
      )}
    >
      {data.ran && <TraceBadge ran={data.ran} />}
      {spec.acceptsIncoming && (
        <Handle type="target" position={Position.Left} isConnectable={false} style={HIDDEN_HANDLE} />
      )}
      <div className="flex items-center gap-2">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="truncate text-sm font-medium">{data.name}</span>
      </div>
      <p className="mt-1 truncate text-xs text-muted-foreground">
        {data.ran ? formatStepDuration(data.ran.durationMs) : skipped ? "Not executed" : spec.label}
      </p>
      {spec.handles.length > 0
        ? spec.handles.map((handle, i) => (
            <Handle
              key={handle}
              id={handle}
              type="source"
              position={Position.Right}
              isConnectable={false}
              style={{ ...HIDDEN_HANDLE, top: `${((i + 1) * 100) / (spec.handles.length + 1)}%` }}
            />
          ))
        : spec.acceptsOutgoing && (
            <Handle type="source" position={Position.Right} isConnectable={false} style={HIDDEN_HANDLE} />
          )}
    </div>
  );
}

const nodeTypes = Object.fromEntries(Object.keys(NODE_SPECS).map((type) => [type, PathNodeView]));

// A read-only picture of a flow with the path of one run drawn on it.
export function PathCanvas({
  graph,
  trace,
  selected,
  onSelect,
}: {
  graph: Graph;
  trace: Trace | null;
  selected: string | null;
  onSelect: (nodeId: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const flow = useMemo(() => toReactFlow(graph), [graph]);
  const nodes = useMemo<PathNode[]>(
    () =>
      flow.nodes.map((n) => ({
        id: n.id,
        type: n.type as NodeType,
        position: n.position,
        data: { name: n.data.name, ran: trace?.nodes.get(n.id), tracing: trace !== null },
        selected: n.id === selected,
      })),
    [flow, trace, selected],
  );
  const edges = useMemo(
    () =>
      flow.edges.map((e) => ({
        ...e,
        style: !trace
          ? undefined
          : edgeTaken(e, trace)
            ? { stroke: "var(--color-emerald-600)", strokeWidth: 3 }
            : { strokeDasharray: "5 4", opacity: 0.5 },
      })),
    [flow, trace],
  );

  return (
    <div className="h-[420px] overflow-hidden rounded-xl border" aria-label="Flow path">
      <ReactFlow
        colorMode={resolvedTheme === "dark" ? "dark" : "light"}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesFocusable={false}
        zoomOnScroll={false}
        preventScrolling={false}
        onNodeClick={(_, node) => onSelect(node.id)}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
        proOptions={{ hideAttribution: false }}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
