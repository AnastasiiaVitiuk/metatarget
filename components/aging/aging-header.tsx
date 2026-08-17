"use client"

import { Hourglass, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function AgingHeader({
  onHome,
  onReset,
}: {
  onHome?: () => void
  onReset?: () => void
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={onHome}
          className="group flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="MetaClock home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform group-hover:scale-105">
            <Hourglass className="h-5 w-5" />
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span className="text-[15px] font-semibold tracking-tight">MetaClock</span>
            <span className="text-[11px] text-muted-foreground">Biological age discovery</span>
          </span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] text-muted-foreground sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            DNA methylation clocks
          </span>
          {onReset && (
            <Button variant="outline" size="sm" onClick={onReset} className="gap-1.5 bg-transparent">
              <RotateCcw className="h-3.5 w-3.5" />
              New analysis
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
