"use client"

import { useEffect, useState } from "react"
import {
  Dna,
  Database,
  Brain,
  FileSearch,
  Network,
  Check,
  Loader2,
  ChevronRight,
} from "lucide-react"
import type { AgentId, AgentStage } from "@/lib/types"
import { SourceBadge } from "@/components/source-badge"
import { cn } from "@/lib/utils"

const ICONS: Record<AgentId, React.ComponentType<{ className?: string }>> = {
  biological: Dna,
  retrieval: Database,
  reasoning: Brain,
  evidence: FileSearch,
  visualization: Network,
}

const FALLBACK_STAGES: { id: AgentId; name: string; role: string }[] = [
  { id: "biological", name: "Biological Agent", role: "Interpreting query into disease biology" },
  { id: "retrieval", name: "Retrieval Agent", role: "Gathering candidate targets & annotations" },
  { id: "reasoning", name: "Reasoning Agent", role: "Scoring tractability, selectivity & risk" },
  { id: "evidence", name: "Evidence Agent", role: "Grounding claims in primary sources" },
  { id: "visualization", name: "Visualization Agent", role: "Building the mechanistic pathway map" },
]

export function AgentPipeline({
  stages,
  running,
}: {
  stages?: AgentStage[]
  running: boolean
}) {
  const list = stages ?? FALLBACK_STAGES
  const [active, setActive] = useState(0)

  // Advance through stages while running (visual pacing).
  useEffect(() => {
    if (!running) {
      setActive(list.length)
      return
    }
    setActive(0)
    const timer = setInterval(() => {
      setActive((a) => {
        if (a >= list.length - 1) return a
        return a + 1
      })
    }, 700)
    return () => clearInterval(timer)
  }, [running, list.length])

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          {running && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        <h2 className="text-sm font-semibold">Agent pipeline</h2>
        <span className="text-xs text-muted-foreground">
          {running ? "Reasoning in progress" : "Completed"}
        </span>
      </div>

      <ol className="flex flex-col gap-1.5">
        {list.map((stage, i) => {
          const Icon = ICONS[stage.id]
          const isDone = running ? i < active : true
          const isActive = running && i === active
          const detail = "detail" in stage ? (stage as AgentStage).detail : undefined
          const sources = "sources" in stage ? (stage as AgentStage).sources : undefined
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
                  <span className="text-sm font-medium">{stage.name}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="truncate text-xs text-muted-foreground">{stage.role}</span>
                </div>
                {detail && (isDone || isActive) && (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
                )}
                {sources && (isDone || isActive) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sources.map((s) => (
                      <SourceBadge key={s} source={s} />
                    ))}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
