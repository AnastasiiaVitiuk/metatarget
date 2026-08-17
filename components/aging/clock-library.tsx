"use client"

import type { AgingClock } from "@/lib/aging/types"
import { CLOCKS } from "@/lib/aging/knowledge"
import { cn } from "@/lib/utils"

const TYPE_LABEL: Record<AgingClock["type"], string> = {
  estimator: "Age estimator",
  phenotypic: "Phenotypic",
  mortality: "Mortality",
  pace: "Pace of aging",
}

export function clockColor(chart: number): string {
  return `var(--chart-${chart})`
}

export function ClockLibrary({
  selected,
  onSelect,
  compact,
}: {
  selected?: string
  onSelect?: (id: string) => void
  compact?: boolean
}) {
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3")}>
      {CLOCKS.map((clock) => {
        const active = selected === clock.id
        const interactive = Boolean(onSelect)
        const Wrapper = interactive ? "button" : "div"
        return (
          <Wrapper
            key={clock.id}
            {...(interactive
              ? { type: "button" as const, onClick: () => onSelect?.(clock.id) }
              : {})}
            className={cn(
              "flex flex-col gap-2 rounded-xl border p-4 text-left transition",
              active
                ? "border-primary/60 bg-primary/5 shadow-sm"
                : "border-border bg-card",
              interactive && !active && "hover:border-primary/40 hover:shadow-sm",
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold"
                style={{ backgroundColor: `color-mix(in oklch, ${clockColor(clock.chart)} 16%, transparent)`, color: clockColor(clock.chart) }}
                aria-hidden
              >
                {clock.name.slice(0, 2)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight">
                  {clock.name}
                  <span className="ml-1.5 font-normal text-muted-foreground">{clock.year}</span>
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {TYPE_LABEL[clock.type]} · {clock.tissue}
                </p>
              </div>
            </div>
            {!compact && (
              <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{clock.summary}</p>
            )}
            <div className="mt-auto flex items-center gap-1.5 pt-1">
              <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-secondary-foreground">
                {clock.nCpGs} CpGs
              </span>
              <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-secondary-foreground">
                {clock.unit}
              </span>
            </div>
          </Wrapper>
        )
      })}
    </div>
  )
}
