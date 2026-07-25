import type { SourceId } from "@/lib/types"
import { SOURCE_META } from "@/lib/sources"
import { cn } from "@/lib/utils"

export function SourceBadge({
  source,
  className,
}: {
  source: SourceId
  className?: string
}) {
  const meta = SOURCE_META[source]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-xs font-medium text-secondary-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
    </span>
  )
}
