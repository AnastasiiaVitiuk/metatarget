"use client"

import { useState } from "react"
import { Copy, Check, Download } from "lucide-react"
import type { CohortResult } from "@/lib/aging/types"
import { getClock } from "@/lib/aging/knowledge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

function buildReport(result: CohortResult): string {
  const d = result.dataset
  const lines: string[] = []
  lines.push(`MetaClock — Biological Age Report`)
  lines.push(`Cohort: ${d.accession} — ${d.title}`)
  lines.push(`Tissue: ${d.tissue} · Platform: ${d.platform} · Samples analyzed: ${result.samples.length}`)
  lines.push(``)
  lines.push(`Summary`)
  lines.push(result.narrative)
  lines.push(``)
  lines.push(`Per-clock calibration`)
  for (const s of result.clockSummaries) {
    const c = getClock(s.clockId)
    const isPace = c.type === "pace"
    lines.push(
      `  ${c.name} (${c.year}, ${c.nCpGs} CpGs): MAE ${s.mae}${isPace ? "" : " yr"}, r ${s.r}, median ${
        isPace ? `pace ${(1 + s.medianAccel).toFixed(2)}` : `accel ${s.medianAccel} yr`
      }, ${Math.round(s.fractionAccelerated * 100)}% accelerated`,
    )
  }
  lines.push(``)
  lines.push(`Batch diagnostics`)
  lines.push(
    `  Variance explained by batch: ${Math.round(result.batch.batchVarianceBefore * 100)}% before → ${Math.round(
      result.batch.batchVarianceAfter * 100,
    )}% after ComBat`,
  )
  lines.push(`  Probe call rate: ${(result.batch.probeCallRate * 100).toFixed(1)}% · Flagged samples: ${result.batch.flaggedSamples}`)
  return lines.join("\n")
}

export function ReportDialog({
  open,
  onOpenChange,
  result,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  result: CohortResult
}) {
  const [copied, setCopied] = useState(false)
  const content = buildReport(result)

  function copy() {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  function download() {
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${result.dataset.accession}_metaclock_report.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Biological age report — {result.dataset.accession}</DialogTitle>
        </DialogHeader>
        <pre className="max-h-[52vh] overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-secondary/30 p-4 font-mono text-xs leading-relaxed">
          {content}
        </pre>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={copy} className="gap-1.5 bg-transparent">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button size="sm" onClick={download} className="gap-1.5">
            <Download className="size-3.5" />
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
