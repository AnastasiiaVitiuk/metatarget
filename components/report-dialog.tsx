"use client"

import { useState } from "react"
import type { LabData, RankedTarget } from "@/lib/prioritization"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Download, Save, Check, Loader2, Copy } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  content: string
  disease: string
  sessionId: string
  lab: LabData
  ranked: RankedTarget[]
  orderedGenes: string[]
}

export function ReportDialog({
  open,
  onOpenChange,
  title,
  content,
  disease,
  sessionId,
  lab,
  ranked,
  orderedGenes,
}: Props) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  function download() {
    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${disease.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-target-report.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function copy() {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  async function save() {
    setSaving(true)
    try {
      const labArray = Object.entries(lab)
        .filter(([, e]) => e.filled)
        .map(([gene, e]) => ({ gene, ...e }))
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          disease,
          title,
          content,
          labData: labArray,
          targets: ranked.map((r) => ({
            gene: r.target.gene,
            score: r.adjustedScore,
            baseScore: r.baseScore,
            rank: r.rank,
          })),
        }),
      })
      const data = await res.json()
      setSaved(Boolean(data.saved))
      if (!data.saved) console.log("[v0] report saved locally only:", data.error)
      else setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      console.log("[v0] report save error:", (e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-3xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">
            {orderedGenes.length} targets · Markdown export ·{" "}
            {Object.values(lab).some((e) => e.filled)
              ? "includes your proprietary lab data"
              : "platform ranking"}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[52vh]">
          <pre className="whitespace-pre-wrap px-5 py-4 font-mono text-xs leading-relaxed text-foreground/90">
            {content}
          </pre>
        </ScrollArea>

        <DialogFooter className="flex-row justify-end gap-2 border-t border-border px-5 py-3">
          <Button variant="ghost" size="sm" onClick={copy} className="gap-1.5">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="secondary" size="sm" onClick={download} className="gap-1.5">
            <Download className="size-4" />
            Download .md
          </Button>
          <Button size="sm" onClick={save} disabled={saving} className="gap-1.5">
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : saved ? (
              <Check className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            {saved ? "Saved" : "Save to workspace"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
