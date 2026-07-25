"use client"

import { useState, useCallback, useEffect } from "react"
import type { AnalysisResult, Target } from "@/lib/types"
import { AppHeader } from "@/components/app-header"
import { SearchPanel } from "@/components/search-panel"
import { AgentPipeline } from "@/components/agent-pipeline"
import { TargetList } from "@/components/target-list"
import { TargetDetail } from "@/components/target-detail"
import { PathwayGraph } from "@/components/pathway-graph"
import { ChatPanel } from "@/components/chat-panel"
import { getSessionId } from "@/lib/session"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Network, ListOrdered, MessageSquare } from "lucide-react"

type Phase = "idle" | "running" | "done"

export function Workspace() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [selectedGene, setSelectedGene] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string>("")

  useEffect(() => {
    setSessionId(getSessionId())
  }, [])

  const selectedTarget: Target | null =
    result?.targets.find((t) => t.gene === selectedGene) ?? result?.targets[0] ?? null

  const runAnalysis = useCallback(
    async (query: string) => {
      setPhase("running")
      setError(null)
      setResult(null)
      setSelectedGene(null)
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, sessionId }),
        })
        if (!res.ok) throw new Error("Analysis request failed")
        const data = (await res.json()) as AnalysisResult
        setResult(data)
        setSelectedGene(data.targets[0]?.gene ?? null)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong")
        setPhase("idle")
      }
    },
    [sessionId],
  )

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 lg:px-8">
        {phase === "idle" && (
          <SearchPanel onRun={runAnalysis} error={error} />
        )}

        {phase !== "idle" && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="flex flex-col gap-6">
              <AgentPipeline
                result={result}
                onComplete={() => setPhase("done")}
                query={result?.query ?? ""}
              />

              {phase === "done" && result && (
                <Tabs defaultValue="targets" className="w-full">
                  <TabsList className="bg-card">
                    <TabsTrigger value="targets" className="gap-2">
                      <ListOrdered className="h-4 w-4" /> Ranked Targets
                    </TabsTrigger>
                    <TabsTrigger value="pathway" className="gap-2">
                      <Network className="h-4 w-4" /> Pathway Map
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="targets" className="mt-4">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
                      <TargetList
                        targets={result.targets}
                        selectedGene={selectedTarget?.gene ?? null}
                        onSelect={setSelectedGene}
                      />
                      {selectedTarget && <TargetDetail target={selectedTarget} disease={result.disease} />}
                    </div>
                  </TabsContent>

                  <TabsContent value="pathway" className="mt-4">
                    <PathwayGraph
                      graph={result.graph}
                      targets={result.targets}
                      selectedGene={selectedTarget?.gene ?? null}
                      onSelectNode={setSelectedGene}
                    />
                  </TabsContent>
                </Tabs>
              )}
            </div>

            <aside className="xl:sticky xl:top-6 xl:h-[calc(100vh-6rem)]">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MessageSquare className="h-4 w-4" />
                Research Assistant
              </div>
              <ChatPanel
                sessionId={sessionId}
                analysis={result}
                targetGene={selectedTarget?.gene ?? null}
                disabled={phase !== "done"}
              />
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
