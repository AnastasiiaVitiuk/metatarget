"use client"

import { useEffect, useState } from "react"
import { FileInput, ShieldCheck, SlidersHorizontal, Dna, FileText, Check, Loader2, ChevronRight } from "lucide-react"
import { PIPELINE_STAGES } from "@/lib/aging/knowledge"
import { cn } from "@/lib/utils"

const ICONS = [FileInput, ShieldCheck, SlidersHorizontal, Dna, FileText]

export function AnalysisPipeline({ running, datasetLabel }: { running: boolean; datasetLabel?: string }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!running) {
      setActive(PIPELINE_STAGES.length)
      return
    }
    setActive(0)
    const timer = setInterval(() => {
      setActive((a) => (a >= PIPELINE_STAGES.length - 1 ? a : a + 1))
    }, 720)
    return () => clearInterval(timer)
  }, [running])

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          {running && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        <h2 className="text-sm font-semibold">Methylation pipeline</h2>
        <span className="truncate text-xs text-muted-foreground">
          {running ? `Processing ${datasetLabel ?? "cohort"}…` : "Completed"}
        </span>
      </div>

      <ol className="flex flex-col gap-1.5">
        {PIPELINE_STAGES.map((stage, i) => {
          const Icon = ICONS[i % ICONS.length]
          const isDone = running ? i < active : true
          const isActive = running && i === active
          return (
            <li
              key={stage.id}
              className={cn(
                "flex items-start gap-3 rounded-lg border p-3 transition-colors",
                isActive
                  ? "border-primary/60 bg-primary/5"
                  : isDone
                    ? "border-border bg-secondary/30"
                    : "border-border/50 bg-transparent opacity-60",
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : isDone
                      ? "bg-secondary text-primary"
                      : "bg-secondary/50 text-muted-foreground",
                )}
              >
                {isActive ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isDone ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium">{stage.label}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                {(isDone || isActive) && (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stage.description}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
