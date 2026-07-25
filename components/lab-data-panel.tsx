"use client"

import { useState } from "react"
import type { Target } from "@/lib/types"
import { type LabData, type LabEntry, emptyEntry, hasAnyLabData } from "@/lib/prioritization"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { FlaskConical, Upload, RotateCcw, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  targets: Target[]
  lab: LabData
  weight: number
  applied: boolean
  onChange: (lab: LabData) => void
  onWeightChange: (w: number) => void
  onApply: () => void
  onReset: () => void
}

/**
 * Lets researchers enter proprietary per-gene measurements (CRISPR/knockdown
 * dependency, expression log2FC, assay notes) or paste a CSV, then blend that
 * evidence into the ranking with an adjustable trust weight.
 */
export function LabDataPanel({
  targets,
  lab,
  weight,
  applied,
  onChange,
  onWeightChange,
  onApply,
  onReset,
}: Props) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [csv, setCsv] = useState("")
  const [csvOpen, setCsvOpen] = useState(false)

  const num = (v: number | readonly number[]): number => (Array.isArray(v) ? v[0] : (v as number))

  function update(gene: string, patch: Partial<LabEntry>) {
    const current = lab[gene] ?? emptyEntry()
    onChange({ ...lab, [gene]: { ...current, ...patch, filled: true } })
  }

  function parseCsv() {
    // Accept: gene,dependency,log2fc,note  (header optional)
    const next: LabData = { ...lab }
    const geneSet = new Set(targets.map((t) => t.gene.toUpperCase()))
    for (const raw of csv.split(/\r?\n/)) {
      const line = raw.trim()
      if (!line) continue
      const parts = line.split(/[,\t]/).map((p) => p.trim())
      const gene = parts[0]?.toUpperCase()
      if (!gene || !geneSet.has(gene)) continue
      const dep = Number(parts[1])
      const fc = Number(parts[2])
      const note = parts.slice(3).join(", ")
      next[gene] = {
        dependency: Number.isFinite(dep) ? Math.max(-1, Math.min(1, dep)) : 0,
        expressionLog2Fc: Number.isFinite(fc) ? Math.max(-3, Math.min(3, fc)) : 0,
        note: note || "Imported from CSV",
        filled: true,
      }
    }
    onChange(next)
    setCsv("")
    setCsvOpen(false)
  }

  const filledCount = Object.values(lab).filter((e) => e.filled).length

  return (
    <Card className="border-primary/25 bg-primary/[0.04] p-3">
      <button
        className="flex w-full items-center justify-between gap-2 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <FlaskConical className="size-4 text-primary" />
          Proprietary lab data
          {filledCount > 0 && (
            <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-primary">
              {filledCount} gene{filledCount > 1 ? "s" : ""}
            </span>
          )}
        </span>
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Add your own screen results to re-prioritize targets. Dependency comes from CRISPR/RNAi
            (−1 = no effect, +1 = essential); expression is disease-vs-normal log2 fold-change.
          </p>

          <div className="flex flex-col gap-1.5">
            {targets.map((t) => {
              const entry = lab[t.gene] ?? emptyEntry()
              const isOpen = expanded === t.gene
              return (
                <div key={t.gene} className="rounded-md border border-border/60 bg-card/60">
                  <button
                    className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left"
                    onClick={() => setExpanded(isOpen ? null : t.gene)}
                  >
                    <span className="font-mono text-xs font-medium">{t.gene}</span>
                    <span className="flex items-center gap-2">
                      {entry.filled && (
                        <span className="text-[10px] text-primary">
                          dep {entry.dependency.toFixed(1)} · fc {entry.expressionLog2Fc.toFixed(1)}
                        </span>
                      )}
                      <ChevronDown
                        className={cn("size-3.5 text-muted-foreground transition-transform", isOpen && "rotate-180")}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="flex flex-col gap-3 border-t border-border/60 px-2.5 py-3">
                      <label className="flex flex-col gap-1.5">
                        <span className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Dependency (CRISPR/RNAi)</span>
                          <span className="font-mono text-foreground">{entry.dependency.toFixed(2)}</span>
                        </span>
                        <Slider
                          min={-1}
                          max={1}
                          step={0.05}
                          value={[entry.dependency]}
                          onValueChange={(v) => update(t.gene, { dependency: num(v) })}
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Expression log2FC</span>
                          <span className="font-mono text-foreground">{entry.expressionLog2Fc.toFixed(2)}</span>
                        </span>
                        <Slider
                          min={-3}
                          max={3}
                          step={0.1}
                          value={[entry.expressionLog2Fc]}
                          onValueChange={(v) => update(t.gene, { expressionLog2Fc: num(v) })}
                        />
                      </label>
                      <Textarea
                        value={entry.note}
                        onChange={(e) => update(t.gene, { note: e.target.value })}
                        placeholder="Assay note (e.g. Seahorse OCR drop 40% on knockdown)"
                        className="min-h-14 text-xs"
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div>
            <button
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setCsvOpen((v) => !v)}
            >
              <Upload className="size-3.5" /> Paste CSV (gene,dependency,log2fc,note)
            </button>
            {csvOpen && (
              <div className="mt-2 flex flex-col gap-2">
                <Textarea
                  value={csv}
                  onChange={(e) => setCsv(e.target.value)}
                  placeholder={"NDUFS1,0.8,1.4,strong OCR drop\nPINK1,0.5,0.9,mitophagy rescue"}
                  className="min-h-20 font-mono text-xs"
                />
                <Button size="sm" variant="secondary" onClick={parseCsv} disabled={!csv.trim()}>
                  Import rows
                </Button>
              </div>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between text-[11px] text-muted-foreground">
              <span>Trust weight for lab data</span>
              <span className="font-mono text-foreground">{Math.round(weight * 100)}%</span>
            </span>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={[weight]}
              onValueChange={(v) => onWeightChange(num(v))}
            />
          </label>

          <div className="flex gap-2">
            <Button size="sm" className="flex-1" onClick={onApply} disabled={!hasAnyLabData(lab)}>
              {applied ? "Update ranking" : "Reprioritize"}
            </Button>
            {applied && (
              <Button size="sm" variant="ghost" onClick={onReset} title="Revert to platform ranking">
                <RotateCcw className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
