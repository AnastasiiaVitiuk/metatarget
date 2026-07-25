"use client"

import { Hexagon, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function AppHeader({ onReset }: { onReset?: () => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 md:px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Hexagon className="h-5 w-5" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">Helix</span>
          <span className="text-[11px] text-muted-foreground">Multi-agent target discovery</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            GPT-5.5 reasoning
          </span>
          {onReset && (
            <Button variant="outline" size="sm" onClick={onReset} className="gap-1.5 bg-transparent">
              <RotateCcw className="h-3.5 w-3.5" />
              New search
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
