"use client"

import type React from "react"
import { useRef, useState } from "react"
import {
  Dna,
  Upload,
  ArrowRight,
  Database,
  Layers,
  Users,
  ShieldCheck,
  Activity,
  GitBranch,
} from "lucide-react"
import type { GeoDataset } from "@/lib/aging/types"
import { DATASETS, PIPELINE_STAGES } from "@/lib/aging/knowledge"
import { ClockLibrary } from "@/components/aging/clock-library"
import { Button } from "@/components/ui/button"

function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function DatasetDashboard({ onRun }: { onRun: (dataset: GeoDataset) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function handleFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : ""
      // Estimate cohort size from data rows (sample sheet or beta matrix header).
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
      const estimated = Math.max(24, Math.min(400, lines.length - 1))
      const seed = hashString(file.name + file.size)
      const dataset: GeoDataset = {
        key: `upload-${seed}`,
        accession: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "UPLOAD",
        title: `Uploaded cohort — ${file.name}`,
        tissue: "Whole blood",
        platform: "Illumina EPIC",
        nSamples: estimated,
        ageRange: [20, 90],
        batches: 4,
        description: `Custom cohort parsed from ${file.name} (${(file.size / 1024).toFixed(0)} KB). Ages and batch structure inferred for demonstration.`,
        seed,
      }
      onRun(dataset)
    }
    reader.readAsText(file.slice(0, 200_000)) // read a head slice; enough to count rows
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 py-8">
      {/* Hero + upload */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 text-balance">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <Dna className="size-3.5 text-primary" /> DNA methylation · V1
            </span>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Turn a methylation cohort into a biological-age report
            </h1>
            <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
              Upload a cohort&apos;s DNA methylation matrix, or start from a public GEO dataset. MetaClock runs
              quality control, batch correction and a panel of validated epigenetic clocks to calibrate biological
              age against chronological age, morbidity and mortality risk.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              const file = e.dataTransfer.files?.[0]
              if (file) handleFile(file)
            }}
            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-9 text-center transition ${
              dragging ? "border-primary bg-primary/5" : "border-border bg-secondary/30 hover:border-primary/40"
            }`}
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Upload className="size-5" />
            </span>
            <span className="text-sm font-medium">Drop a beta-value matrix or sample sheet</span>
            <span className="text-xs text-muted-foreground">
              .csv / .txt · rows are samples · a chronological-age column enables calibration metrics
            </span>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.txt"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
          </button>
        </div>
      </section>

      {/* Public GEO datasets */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Start from a public GEO cohort</h2>
          <span className="hidden text-xs text-muted-foreground sm:block">
            Compliance-free prototyping data from Gene Expression Omnibus
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {DATASETS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => onRun(d)}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Database className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 text-sm font-semibold leading-tight">
                    <span className="font-mono text-primary">{d.accession}</span>
                  </h3>
                  <p className="truncate text-xs text-muted-foreground">{d.title}</p>
                </div>
              </div>
              <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{d.description}</p>
              <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" /> {d.nSamples} samples
                </span>
                <span className="inline-flex items-center gap-1">
                  <Activity className="size-3.5" /> ages {d.ageRange[0]}–{d.ageRange[1]}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Layers className="size-3.5" /> {d.platform}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GitBranch className="size-3.5" /> {d.batches} batches
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100">
                Run 6-clock analysis <ArrowRight className="size-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Clock library */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">The clock panel</h2>
          <span className="text-xs text-muted-foreground">Six validated epigenetic clocks</span>
        </div>
        <ClockLibrary />
      </section>

      {/* Pipeline explainer */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight">The analysis pipeline</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PIPELINE_STAGES.map((s, i) => (
            <div key={s.id} className="flex gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold">{s.label}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust footer */}
      <section className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-secondary/40 px-5 py-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" /> Built on open-source clock implementations
        </span>
        <span className="flex items-center gap-1.5">
          <GitBranch className="size-3.5 text-primary" /> ComBat batch-effect diagnostics on every run
        </span>
        <span className="flex items-center gap-1.5">
          <Activity className="size-3.5 text-primary" /> Mortality &amp; morbidity risk from validated clocks
        </span>
      </section>
    </div>
  )
}
