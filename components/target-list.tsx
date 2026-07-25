"use client"

import type { Target } from "@/lib/types"
import { cn } from "@/lib/utils"

function Metric({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{pct}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary/70" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function TargetList({
  targets,
  selected,
  onSelect,
}: {
  targets: Target[]
  selected: string
  onSelect: (gene: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold">Ranked targets</h2>
        <span className="text-xs text-muted-foreground">{targets.length} candidates</span>
      </div>
      <ul className="flex flex-col gap-2">
        {targets.map((t, i) => {
          const isSelected = t.gene === selected
          return (
            <li key={t.gene}>
              <button
                onClick={() => onSelect(t.gene)}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-colors",
                  isSelected
                    ? "border-primary/60 bg-primary/5"
                    : "border-border bg-card/60 hover:border-primary/40 hover:bg-card",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-secondary text-[11px] font-semibold tabular-nums text-muted-foreground">
                        {i + 1}
                      </span>
                      <span className="font-mono text-sm font-semibold text-foreground">
                        {t.gene}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{t.protein}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-lg font-semibold tabular-nums text-primary">
                      {t.score}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      score
                    </span>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <Metric label="Assoc." value={t.associationScore} />
                  <Metric label="Drug." value={t.druggability} />
                  <Metric label="Safety" value={t.safety} />
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
