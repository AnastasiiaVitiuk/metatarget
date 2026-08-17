"use client"

import { useMemo } from "react"
import type { CohortResult } from "@/lib/aging/types"
import { getClock } from "@/lib/aging/knowledge"
import { clockColor } from "@/components/aging/clock-library"

const W = 480
const H = 320
const PAD = { l: 44, r: 16, t: 16, b: 36 }

function niceDomain(min: number, max: number): [number, number] {
  const pad = (max - min) * 0.08 || 1
  return [Math.floor(min - pad), Math.ceil(max + pad)]
}

/** Scatter of chronological age (x) vs predicted biological age / pace (y). */
function ClockScatter({
  result,
  clockId,
  selectedSample,
  onSelect,
}: {
  result: CohortResult
  clockId: string
  selectedSample?: string
  onSelect?: (id: string) => void
}) {
  const clock = getClock(clockId)
  const isPace = clock.type === "pace"
  const color = clockColor(clock.chart)

  const points = result.samples.map((s) => ({
    id: s.id,
    x: s.chronologicalAge,
    y: s.clocks.find((c) => c.clockId === clockId)!.predicted,
  }))

  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const [x0, x1] = niceDomain(Math.min(...xs), Math.max(...xs))
  const [y0, y1] = isPace ? niceDomain(Math.min(...ys, 0.7), Math.max(...ys, 1.3)) : [x0, x1]

  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const sx = (v: number) => PAD.l + ((v - x0) / (x1 - x0)) * plotW
  const sy = (v: number) => PAD.t + (1 - (v - y0) / (y1 - y0)) * plotH

  const xTicks = 5
  const tickVals = Array.from({ length: xTicks }, (_, i) => x0 + ((x1 - x0) * i) / (xTicks - 1))
  const yTickVals = Array.from({ length: xTicks }, (_, i) => y0 + ((y1 - y0) * i) / (xTicks - 1))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${clock.name} predicted vs chronological age`}>
      {/* gridlines */}
      {yTickVals.map((v, i) => (
        <line key={`gy${i}`} x1={PAD.l} x2={W - PAD.r} y1={sy(v)} y2={sy(v)} stroke="var(--border)" strokeWidth={1} />
      ))}
      {/* reference line: identity (y=x) or pace = 1 */}
      {isPace ? (
        <line x1={PAD.l} x2={W - PAD.r} y1={sy(1)} y2={sy(1)} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeWidth={1.25} />
      ) : (
        <line x1={sx(Math.max(x0, y0))} y1={sy(Math.max(x0, y0))} x2={sx(Math.min(x1, y1))} y2={sy(Math.min(x1, y1))} stroke="var(--muted-foreground)" strokeDasharray="4 4" strokeWidth={1.25} />
      )}
      {/* axes labels */}
      {tickVals.map((v, i) => (
        <text key={`tx${i}`} x={sx(v)} y={H - PAD.b + 16} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 10 }}>
          {Math.round(v)}
        </text>
      ))}
      {yTickVals.map((v, i) => (
        <text key={`ty${i}`} x={PAD.l - 8} y={sy(v) + 3} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 10 }}>
          {isPace ? v.toFixed(1) : Math.round(v)}
        </text>
      ))}
      <text x={PAD.l + plotW / 2} y={H - 2} textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: 10 }}>
        Chronological age (years)
      </text>
      {/* points */}
      {points.map((p) => {
        const active = p.id === selectedSample
        return (
          <circle
            key={p.id}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={active ? 5 : 3}
            fill={active ? color : `color-mix(in oklch, ${color} 55%, transparent)`}
            stroke={active ? "var(--background)" : "none"}
            strokeWidth={active ? 1.5 : 0}
            className="cursor-pointer transition-all"
            onClick={() => onSelect?.(p.id)}
          >
            <title>{`${p.id}: chronological ${p.x}, ${clock.name} ${isPace ? p.y.toFixed(2) : p.y.toFixed(1)}`}</title>
          </circle>
        )
      })}
    </svg>
  )
}

/** Histogram of age acceleration for the selected clock. */
function AccelHistogram({ result, clockId }: { result: CohortResult; clockId: string }) {
  const clock = getClock(clockId)
  const color = clockColor(clock.chart)
  const accels = result.samples.map((s) => s.clocks.find((c) => c.clockId === clockId)!.acceleration)

  const bins = useMemo(() => {
    const min = Math.min(...accels)
    const max = Math.max(...accels)
    const count = 18
    const width = (max - min) / count || 1
    const arr = Array.from({ length: count }, (_, i) => ({ x0: min + i * width, x1: min + (i + 1) * width, n: 0 }))
    for (const a of accels) {
      const idx = Math.min(count - 1, Math.max(0, Math.floor((a - min) / width)))
      arr[idx].n++
    }
    return { arr, min, max }
  }, [accels])

  const maxN = Math.max(...bins.arr.map((b) => b.n))
  const zeroX = (0 - bins.min) / (bins.max - bins.min || 1)

  return (
    <div>
      <div className="flex h-28 items-end gap-[2px]">
        {bins.arr.map((b, i) => {
          const positive = (b.x0 + b.x1) / 2 >= 0
          return (
            <div
              key={i}
              className="flex-1 rounded-t-[2px]"
              style={{
                height: `${(b.n / maxN) * 100}%`,
                backgroundColor: positive ? color : `color-mix(in oklch, ${color} 35%, var(--muted))`,
              }}
              title={`${b.x0.toFixed(1)} to ${b.x1.toFixed(1)}: ${b.n}`}
            />
          )
        })}
      </div>
      <div className="relative mt-1 h-4 text-[10px] text-muted-foreground">
        <span className="absolute left-0">{bins.min.toFixed(1)}</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${zeroX * 100}%` }}>
          0
        </span>
        <span className="absolute right-0">{bins.max.toFixed(1)}</span>
      </div>
    </div>
  )
}

export function CohortOverview({
  result,
  clockId,
  selectedSample,
  onSelectSample,
}: {
  result: CohortResult
  clockId: string
  selectedSample?: string
  onSelectSample?: (id: string) => void
}) {
  const clock = getClock(clockId)
  const summary = result.clockSummaries.find((c) => c.clockId === clockId)!
  const isPace = clock.type === "pace"

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={isPace ? "Mean |pace−1|" : "MAE vs age"} value={isPace ? summary.mae.toFixed(2) : `${summary.mae} yr`} />
        <StatCard label="Correlation r" value={summary.r.toFixed(isPace ? 2 : 3)} />
        <StatCard
          label={isPace ? "Median pace" : "Median accel"}
          value={isPace ? (1 + summary.medianAccel).toFixed(2) : `${summary.medianAccel > 0 ? "+" : ""}${summary.medianAccel} yr`}
        />
        <StatCard label="% accelerated" value={`${Math.round(summary.fractionAccelerated * 100)}%`} />
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-sm font-semibold">
            {clock.name} — {isPace ? "pace" : "predicted age"} vs chronological age
          </h3>
          <span className="text-xs text-muted-foreground">{result.samples.length} samples</span>
        </div>
        <p className="mb-2 text-xs text-muted-foreground">
          Dashed line marks {isPace ? "pace = 1.0 (aging one year per year)" : "perfect calibration (predicted = chronological)"}. Click a point to
          open its dossier.
        </p>
        <ClockScatter result={result} clockId={clockId} selectedSample={selectedSample} onSelect={onSelectSample} />
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Age-acceleration distribution</h3>
          <span className="text-xs text-muted-foreground">residual from calibration</span>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">{clock.interpretation}</p>
        <AccelHistogram result={result} clockId={clockId} />
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{value}</p>
    </div>
  )
}
