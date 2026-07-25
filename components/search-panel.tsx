"use client"

import type React from "react"
import { useState } from "react"
import { Search, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ALL_SOURCES } from "@/lib/sources"
import { SourceBadge } from "@/components/source-badge"

const EXAMPLES = [
  "Restore OXPHOS in primary mitochondrial dysfunction",
  "Find druggable targets for Phenylketonuria (PKU)",
  "Rank targets for Type 2 Diabetes glycemic control",
  "Prioritize targets for Maple Syrup Urine Disease (MSUD)",
]

export function SearchPanel({
  onSubmit,
  loading,
}: {
  onSubmit: (query: string) => void
  loading: boolean
}) {
  const [value, setValue] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim() || loading) return
    onSubmit(value.trim())
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 text-balance">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Reason across biology to find your next target
        </h1>
        <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          Describe a disease, phenotype, or gene. A chain of specialized agents traverses curated
          knowledge to retrieve candidates, score tractability, ground every claim in evidence, and
          map the underlying mechanism.
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted-foreground" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. druggable targets to restore mitochondrial OXPHOS"
            className="h-12 w-full rounded-lg border border-border bg-card pl-10 pr-32 text-sm outline-none ring-primary/40 transition focus:ring-2"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={loading || !value.trim()}
            className="absolute right-1.5 h-9 gap-1.5"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setValue(ex)
                onSubmit(ex)
              }}
              disabled={loading}
              className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground disabled:opacity-50"
            >
              {ex}
            </button>
          ))}
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <span className="text-xs font-medium text-muted-foreground">Knowledge sources</span>
        {ALL_SOURCES.map((s) => (
          <SourceBadge key={s} source={s} />
        ))}
      </div>
    </div>
  )
}
