"use client"

import { useState } from "react"
import { ArrowUpDown } from "lucide-react"
import type { CohortResult, CohortSample } from "@/lib/aging/types"

type SortKey = "chronologicalAge" | "grimage" | "dunedinpace" | "mortalityRisk"

function accel(s: CohortSample, id: string) {
  return s.clocks.find((c) => c.clockId === id)!.acceleration
}
function pace(s: CohortSample) {
  return s.clocks.find((c) => c.clockId === "dunedinpace")!.predicted
}

function accelClass(v: number) {
  if (v >= 4) return "text-destructive"
  if (v <= -4) return "text-primary"
  return "text-foreground"
}

export function SampleTable({
  result,
  selectedSample,
  onSelect,
}: {
  result: CohortResult
  selectedSample?: string
  onSelect?: (id: string) => void
}) {
  const [sort, setSort] = useState<SortKey>("mortalityRisk")
  const [dir, setDir] = useState<"asc" | "desc">("desc")

  const rows = [...result.samples].sort((a, b) => {
    const va = sort === "grimage" ? accel(a, "grimage") : sort === "dunedinpace" ? pace(a) : a[sort]
    const vb = sort === "grimage" ? accel(b, "grimage") : sort === "dunedinpace" ? pace(b) : b[sort]
    return dir === "asc" ? va - vb : vb - va
  })

  function toggle(key: SortKey) {
    if (sort === key) setDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSort(key)
      setDir("desc")
    }
  }

  const Th = ({ label, k, className }: { label: string; k: SortKey; className?: string }) => (
    <th className={className}>
      <button
        type="button"
        onClick={() => toggle(k)}
        className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-wider transition hover:text-foreground ${
          sort === k ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
        <ArrowUpDown className="size-3" />
      </button>
    </th>
  )

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="max-h-[560px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr className="border-b border-border text-left">
              <th className="px-3 py-2.5 text-[11px] uppercase tracking-wider text-muted-foreground">Sample</th>
              <Th label="Age" k="chronologicalAge" className="px-3 py-2.5 text-right" />
              <Th label="GrimAge Δ" k="grimage" className="px-3 py-2.5 text-right" />
              <Th label="PACE" k="dunedinpace" className="px-3 py-2.5 text-right" />
              <Th label="10y risk" k="mortalityRisk" className="px-3 py-2.5 text-right" />
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const active = s.id === selectedSample
              const grim = accel(s, "grimage")
              return (
                <tr
                  key={s.id}
                  onClick={() => onSelect?.(s.id)}
                  className={`cursor-pointer border-b border-border/50 last:border-0 transition-colors ${
                    active ? "bg-primary/5" : "hover:bg-secondary/40"
                  }`}
                >
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs">{s.id.split("_").pop()}</span>
                      <span className="rounded bg-secondary px-1 py-0.5 text-[10px] text-secondary-foreground">{s.sex}</span>
                      <span className="text-[10px] text-muted-foreground">{s.batch}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{s.chronologicalAge}</td>
                  <td className={`px-3 py-2 text-right font-mono tabular-nums ${accelClass(grim)}`}>
                    {grim > 0 ? "+" : ""}
                    {grim}
                  </td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{pace(s).toFixed(2)}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{s.mortalityRisk}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
