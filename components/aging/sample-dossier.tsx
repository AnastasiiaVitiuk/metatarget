"use client"

import { HeartPulse, Activity, User } from "lucide-react"
import type { CohortSample } from "@/lib/aging/types"
import { CLOCKS, getClock } from "@/lib/aging/knowledge"
import { clockColor } from "@/components/aging/clock-library"

function riskTone(v: number): { label: string; color: string } {
  if (v >= 25) return { label: "Elevated", color: "var(--destructive)" }
  if (v >= 12) return { label: "Moderate", color: "var(--accent)" }
  return { label: "Low", color: "var(--primary)" }
}

/** Semi-circular gauge for a 0–100 risk value. */
function RiskGauge({ value, label, unit, color }: { value: number; label: string; unit: string; color: string }) {
  const clamped = Math.max(0, Math.min(100, value))
  const r = 46
  const circ = Math.PI * r // half circle
  const dash = (clamped / 100) * circ
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 120 70" className="w-full max-w-[160px]">
        <path d="M 8 62 A 52 52 0 0 1 112 62" fill="none" stroke="var(--secondary)" strokeWidth={10} strokeLinecap="round" />
        <path
          d="M 8 62 A 52 52 0 0 1 112 62"
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
        <text x="60" y="52" textAnchor="middle" className="fill-foreground" style={{ fontSize: 20, fontWeight: 700 }}>
          {value}
          <tspan style={{ fontSize: 10, fontWeight: 500 }} className="fill-muted-foreground">
            {unit}
          </tspan>
        </text>
      </svg>
      <span className="mt-1 text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  )
}

export function SampleDossier({ sample }: { sample: CohortSample | null }) {
  if (!sample) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-card/40 p-6 text-center text-sm text-muted-foreground">
        Select a sample from the scatter plot or table to open its dossier.
      </div>
    )
  }

  const risk = riskTone(sample.mortalityRisk)
  const maxAbsAccel = Math.max(
    ...CLOCKS.filter((c) => c.type !== "pace").map((c) => Math.abs(sample.clocks.find((v) => v.clockId === c.id)!.acceleration)),
    6,
  )
  const pace = sample.clocks.find((c) => c.clockId === "dunedinpace")!.predicted

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <User className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-sm font-semibold">{sample.id}</p>
          <p className="text-xs text-muted-foreground">
            {sample.sex === "F" ? "Female" : "Male"} · chronological age {sample.chronologicalAge} · batch {sample.batch}
          </p>
        </div>
      </div>

      {/* Risk gauges */}
      <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-secondary/20 p-3">
        <RiskGauge value={sample.mortalityRisk} label="10-yr mortality" unit="%" color={risk.color} />
        <RiskGauge value={sample.morbidityIndex} label="Morbidity index" unit="" color="var(--chart-2)" />
      </div>
      <div className="flex items-center justify-center gap-2 text-xs">
        <HeartPulse className="size-3.5" style={{ color: risk.color }} />
        <span className="font-medium" style={{ color: risk.color }}>
          {risk.label} risk profile
        </span>
        <span className="text-muted-foreground">· PACE {pace.toFixed(2)} yr/yr</span>
      </div>

      {/* Per-clock acceleration */}
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Activity className="size-3.5" /> Per-clock estimate
        </h3>
        <div className="flex flex-col gap-2.5">
          {CLOCKS.map((clock) => {
            const v = sample.clocks.find((c) => c.clockId === clock.id)!
            const isPace = clock.type === "pace"
            const color = clockColor(clock.chart)
            if (isPace) {
              const dev = v.predicted - 1
              const w = Math.min(50, (Math.abs(dev) / 0.6) * 50)
              return (
                <div key={clock.id} className="text-xs">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-medium">{clock.name}</span>
                    <span className="font-mono tabular-nums">{v.predicted.toFixed(2)} yr/yr</span>
                  </div>
                  <div className="relative h-2 rounded-full bg-secondary">
                    <span className="absolute left-1/2 top-0 h-full w-px bg-border" />
                    <span
                      className="absolute top-0 h-full rounded-full"
                      style={{ backgroundColor: color, left: dev >= 0 ? "50%" : `${50 - w}%`, width: `${w}%` }}
                    />
                  </div>
                </div>
              )
            }
            const w = Math.min(50, (Math.abs(v.acceleration) / maxAbsAccel) * 50)
            return (
              <div key={clock.id} className="text-xs">
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-medium">{clock.name}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {v.predicted} yr
                    <span className={v.acceleration >= 0 ? "ml-1.5 text-destructive" : "ml-1.5 text-primary"}>
                      ({v.acceleration > 0 ? "+" : ""}
                      {v.acceleration})
                    </span>
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-secondary">
                  <span className="absolute left-1/2 top-0 h-full w-px bg-border" />
                  <span
                    className="absolute top-0 h-full rounded-full"
                    style={{ backgroundColor: color, left: v.acceleration >= 0 ? "50%" : `${50 - w}%`, width: `${w}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          Bars show acceleration relative to chronological age (right = older than calendar age). DunedinPACE is centered
          on 1.0 yr/yr.
        </p>
      </div>
    </div>
  )
}
