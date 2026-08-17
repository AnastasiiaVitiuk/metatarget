"use client"

import type { CohortResult } from "@/lib/aging/types"
import { getClock } from "@/lib/aging/knowledge"
import { clockColor } from "@/components/aging/clock-library"

/** Heatmap cell color: correlation 0→1 mapped onto the primary hue. */
function cellStyle(r: number): React.CSSProperties {
  const mix = Math.round(Math.max(0, Math.min(1, r)) * 85)
  return {
    backgroundColor: `color-mix(in oklch, var(--primary) ${mix}%, var(--card))`,
    color: mix > 50 ? "var(--primary-foreground)" : "var(--foreground)",
  }
}

export function ClockAgreement({ result, onSelectClock }: { result: CohortResult; onSelectClock?: (id: string) => void }) {
  const { clockIds, agreementMatrix } = result

  return (
    <div className="flex flex-col gap-4">
      {/* Correlation heatmap */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Cross-clock acceleration agreement</h3>
        <p className="mb-3 mt-0.5 text-xs text-muted-foreground">
          Pearson correlation between clocks&apos; age-acceleration estimates. Low off-diagonal values reveal where clocks
          disagree about who is aging fast.
        </p>
        <div className="overflow-x-auto">
          <table className="border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="w-16" />
                {clockIds.map((id) => (
                  <th key={id} className="px-1 pb-1 text-[10px] font-medium text-muted-foreground">
                    {getClock(id).name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clockIds.map((rowId, i) => (
                <tr key={rowId}>
                  <td className="pr-2 text-right text-[10px] font-medium text-muted-foreground">{getClock(rowId).name}</td>
                  {clockIds.map((colId, j) => (
                    <td key={colId} className="p-0">
                      <div
                        className="flex h-10 w-14 items-center justify-center rounded-md font-mono text-xs tabular-nums"
                        style={cellStyle(agreementMatrix[i][j])}
                      >
                        {agreementMatrix[i][j].toFixed(2)}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-clock summary table */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-3 text-sm font-semibold">Per-clock calibration</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="pb-2 font-medium">Clock</th>
                <th className="pb-2 text-right font-medium">MAE</th>
                <th className="pb-2 text-right font-medium">r</th>
                <th className="pb-2 text-right font-medium">Median accel</th>
                <th className="pb-2 text-right font-medium">% accel</th>
              </tr>
            </thead>
            <tbody>
              {result.clockSummaries.map((s) => {
                const clock = getClock(s.clockId)
                const isPace = clock.type === "pace"
                return (
                  <tr
                    key={s.clockId}
                    className="cursor-pointer border-b border-border/60 last:border-0 hover:bg-secondary/40"
                    onClick={() => onSelectClock?.(s.clockId)}
                  >
                    <td className="py-2">
                      <span className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: clockColor(clock.chart) }} />
                        <span className="font-medium">{clock.name}</span>
                        <span className="text-xs text-muted-foreground">{clock.year}</span>
                      </span>
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">{isPace ? s.mae.toFixed(2) : `${s.mae}`}</td>
                    <td className="py-2 text-right font-mono tabular-nums">{s.r.toFixed(isPace ? 2 : 3)}</td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {isPace ? (1 + s.medianAccel).toFixed(2) : `${s.medianAccel > 0 ? "+" : ""}${s.medianAccel}`}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">{Math.round(s.fractionAccelerated * 100)}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
