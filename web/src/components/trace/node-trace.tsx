import type { NodeTrace } from "@/lib/trace/overlay";
import { cn } from "@/lib/utils";

export function traceNodeClass(ran: NodeTrace | undefined, skipped: boolean): string {
  return cn(
    ran && !ran.failed && "border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950",
    ran?.failed && "border-red-600 bg-red-50 dark:border-red-400 dark:bg-red-950",
    skipped && "border-dashed bg-muted text-muted-foreground shadow-none",
  );
}

export function TraceBadge({ ran }: { ran: NodeTrace }) {
  return (
    <span
      className={cn(
        "absolute -top-2.5 -left-2.5 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold text-white",
        ran.failed ? "bg-red-700" : "bg-emerald-700",
      )}
      title={ran.count > 1 ? `Ran ${ran.count} times` : undefined}
    >
      <span className="sr-only">{ran.failed ? "Failed, step " : "Step "}</span>
      {ran.order}
      {ran.count > 1 && <span aria-hidden> ×{ran.count}</span>}
      {ran.count > 1 && <span className="sr-only">, ran {ran.count} times</span>}
    </span>
  );
}
