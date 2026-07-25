"use client"

import type { Target } from "@/lib/types"
import type { RankedTarget } from "@/lib/prioritization"
import { cn } from "@/lib/utils"
import { ArrowUp, ArrowDown, Minus } from "lucide-react"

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

function RankShift({ from, to }: { from: number; to: number }) {
  const diff = from - to // positive = moved up
  if (diff === 0) {
    return (
      <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
        <Minus className="size-2.5" />
      </span>
    )
  }
  const up = diff > 0
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 text-[10px] font-medium",
        up ? "text-emerald-400" : "text-destructive",
      )}
    >
      {up ? <ArrowUp className="size-2.5" /> : <ArrowDown className="size-2.5" />}
      {Math.abs(diff)}
    </span>
  )
}

export function TargetList({
  targets,
  ranked,
  selected,
  onSelect,
}: {
  targets: Target[]
  ranked?: RankedTarget[]
  selected: string
  onSelect: (gene: string) => void
}) {
  // Prefer the reprioritized ranking when present.
  const rows: { target: Target; rank: number; score: number; row?: RankedTarget }[] = ranked
    ? ranked.map((r) => ({ target: r.target, rank: r.rank, score: r.adjustedScore, row: r }))
    : targets.map((t, i) => ({ target: t, rank: i + 1, score: t.score }))

  const applied = Boolean(ranked)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold">Ranked targets</h2>
        <span className="text-xs text-muted-foreground">
          {applied ? "lab-adjusted" : `${rows.length} candidates`}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map(({ target: t, rank, score, row }) => {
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
                        {rank}
                      </span>
                      <span className="font-mono text-sm font-semibold text-foreground">{t.gene}</span>
                      {row && <RankShift from={row.baseRank} to={row.rank} />}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{t.protein}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="flex items-baseline gap-1">
                      <span className="text-lg font-semibold tabular-nums text-primary">{score}</span>
                      {row && row.delta !== 0 && (
                        <span
                          className={cn(
                            "text-[10px] font-medium tabular-nums",
                            row.delta > 0 ? "text-emerald-400" : "text-destructive",
                          )}
                        >
                          {row.delta > 0 ? `+${row.delta}` : row.delta}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {applied ? "adj. score" : "score"}
                    </span>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  <Metric label="Assoc." value={t.associationScore} />
                  <Metric label="Drug." value={t.druggability} />
                  <Metric label="Safety" value={t.safety} />
                </div>
                {row && row.userEvidence !== null && (
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    Your data: evidence {row.userEvidence.toFixed(2)}
                  </p>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
