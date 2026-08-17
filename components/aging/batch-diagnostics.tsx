"use client"

import { CheckCircle2, AlertTriangle } from "lucide-react"
import type { CohortResult } from "@/lib/aging/types"

function pct(n: number) {
  return `${Math.round(n * 100)}%`
}

export function BatchDiagnostics({ result }: { result: CohortResult }) {
  const { batch } = result
  const maxOffset = Math.max(...batch.batchOffsets.map((b) => Math.abs(b.offsetBefore)), 1)
  const improved = batch.batchVarianceBefore - batch.batchVarianceAfter

  return (
    <div className="flex flex-col gap-4">
      {/* Variance explained by batch, before/after */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Variance explained by batch</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
            <CheckCircle2 className="size-3.5" /> {pct(improved)} removed
          </span>
        </div>
        <p className="mb-4 mt-0.5 text-xs text-muted-foreground">
          Fraction of variance in raw clock predictions attributable to plate/array batch, before and after ComBat
          correction. Lower is better — residual batch signal biases acceleration estimates.
        </p>
        <VarBar label="Before correction" value={batch.batchVarianceBefore} tone="warn" />
        <div className="h-3" />
        <VarBar label="After ComBat" value={batch.batchVarianceAfter} tone="ok" />
      </div>

      {/* Per-batch offsets */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Per-batch mean offset</h3>
        <p className="mb-4 mt-0.5 text-xs text-muted-foreground">
          Systematic age-prediction shift per batch (years). ComBat centers these toward zero.
        </p>
        <div className="flex flex-col gap-3">
          {batch.batchOffsets.map((b) => (
            <div key={b.batch} className="flex items-center gap-3">
              <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">
                {b.batch}
                <span className="ml-1 text-[10px]">({b.n})</span>
              </span>
              <div className="relative h-6 flex-1 rounded-md bg-secondary/50">
                <span className="absolute left-1/2 top-0 h-full w-px bg-border" />
                {/* before */}
                <OffsetBar value={b.offsetBefore} max={maxOffset} tone="warn" />
                {/* after */}
                <OffsetBar value={b.offsetAfter} max={maxOffset} tone="ok" thin />
              </div>
              <span className="w-24 shrink-0 text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                {b.offsetBefore > 0 ? "+" : ""}
                {b.offsetBefore} → {b.offsetAfter > 0 ? "+" : ""}
                {b.offsetAfter}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-4 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-3 rounded-sm bg-accent" /> before
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-3 rounded-sm bg-primary" /> after
          </span>
        </div>
      </div>

      {/* QC summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <QcCard label="Probe call rate" value={pct(batch.probeCallRate)} ok={batch.probeCallRate > 0.97} okText="passing" />
        <QcCard label="Flagged samples" value={`${batch.flaggedSamples}`} ok={batch.flaggedSamples <= result.samples.length * 0.03} okText="within threshold" />
        <QcCard label="Cohort size" value={`${result.samples.length}`} ok okText="analyzed" />
      </div>
    </div>
  )
}

function VarBar({ label, value, tone }: { label: string; value: number; tone: "warn" | "ok" }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono tabular-nums">{pct(value)}</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full rounded-full ${tone === "warn" ? "bg-accent" : "bg-primary"}`}
          style={{ width: `${Math.max(2, value * 100)}%` }}
        />
      </div>
    </div>
  )
}

function OffsetBar({ value, max, tone, thin }: { value: number; max: number; tone: "warn" | "ok"; thin?: boolean }) {
  const half = 50
  const w = (Math.abs(value) / max) * half
  const positive = value >= 0
  return (
    <span
      className={`absolute top-1/2 -translate-y-1/2 rounded-sm ${tone === "warn" ? "bg-accent" : "bg-primary"} ${thin ? "h-2" : "h-3.5"}`}
      style={{
        left: positive ? "50%" : `${50 - w}%`,
        width: `${w}%`,
        opacity: thin ? 1 : 0.85,
      }}
    />
  )
}

function QcCard({ label, value, ok, okText }: { label: string; value: string; ok: boolean; okText: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{value}</p>
      <p className={`mt-0.5 inline-flex items-center gap-1 text-[11px] ${ok ? "text-primary" : "text-accent"}`}>
        {ok ? <CheckCircle2 className="size-3" /> : <AlertTriangle className="size-3" />}
        {okText}
      </p>
    </div>
  )
}
