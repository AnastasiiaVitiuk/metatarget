"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import type { AnalysisResult, Target } from "@/lib/types"
import { type LabData, reprioritize, hasAnyLabData } from "@/lib/prioritization"
import { buildReport } from "@/lib/report"
import { AgentPipeline } from "@/components/agent-pipeline"
import { TargetList } from "@/components/target-list"
import { TargetDetail } from "@/components/target-detail"
import { PathwayGraphView } from "@/components/pathway-graph"
import { ChatPanel } from "@/components/chat-panel"
import { LabDataPanel } from "@/components/lab-data-panel"
import { ReportDialog } from "@/components/report-dialog"
import { HomeDashboard } from "@/components/home-dashboard"
import { AppHeader } from "@/components/app-header"
import { getSessionId } from "@/lib/session"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { AlertTriangle, FileText } from "lucide-react"

type Phase = "idle" | "running" | "complete"

export function Workspace() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [selectedGene, setSelectedGene] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState("")

  // Proprietary lab data + reprioritization
  const [lab, setLab] = useState<LabData>({})
  const [labWeight, setLabWeight] = useState(0.6)
  const [labApplied, setLabApplied] = useState(false)

  // Report
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    setSessionId(getSessionId())
  }, [])

  // Reprioritized ranking (only when the user has applied lab data).
  const ranked = useMemo(() => {
    if (!result) return undefined
    if (!labApplied || !hasAnyLabData(lab)) return undefined
    return reprioritize(result.targets, lab, labWeight)
  }, [result, lab, labApplied, labWeight])

  // Ordered targets (respect reprioritization for selection defaults).
  const orderedGenes = useMemo(
    () => (ranked ? ranked.map((r) => r.target.gene) : (result?.targets.map((t) => t.gene) ?? [])),
    [ranked, result],
  )

  const activeTarget: Target | null =
    result?.targets.find((t) => t.gene === selectedGene) ?? result?.targets[0] ?? null

  const runAnalysis = useCallback(
    async (query: string) => {
      setPhase("running")
      setError(null)
      setResult(null)
      setSelectedGene("")
      setLab({})
      setLabApplied(false)

      const started = Date.now()
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, sessionId }),
        })
        if (!res.ok) throw new Error("Analysis request failed")
        const data: AnalysisResult = await res.json()

        const elapsed = Date.now() - started
        if (elapsed < 3800) await new Promise((r) => setTimeout(r, 3800 - elapsed))

        setResult(data)
        setSelectedGene(data.targets[0]?.gene ?? "")
        setPhase("complete")
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong")
        setPhase("idle")
      }
    },
    [sessionId],
  )

  function reset() {
    setPhase("idle")
    setResult(null)
    setSelectedGene("")
    setError(null)
    setLab({})
    setLabApplied(false)
  }

  // Report content built from the current (possibly reprioritized) ranking.
  const reportData = useMemo(() => {
    if (!result) return null
    const rows =
      ranked ??
      reprioritize(result.targets, {}, 0) // base ranking wrapped as RankedTarget[]
    return buildReport(result, rows, lab, labApplied)
  }, [result, ranked, lab, labApplied])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader onHome={reset} onReset={phase !== "idle" || result ? reset : undefined} />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 md:px-6">
        {phase === "idle" && !result && (
          <section className="flex flex-1 flex-col">
            <HomeDashboard onSubmit={runAnalysis} sessionId={sessionId} />
            {error && (
              <p className="mt-4 flex items-center gap-2 text-sm text-destructive" role="alert">
                <AlertTriangle className="h-4 w-4" />
                {error}
              </p>
            )}
          </section>
        )}

        {phase === "running" && (
          <section className="flex flex-1 flex-col justify-center py-8">
            <div className="mx-auto w-full max-w-2xl">
              <AgentPipeline running />
            </div>
          </section>
        )}

        {phase === "complete" && result && (
          <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)_360px] xl:grid-cols-[360px_minmax(0,1fr)_400px]">
            {/* Left: query summary + ranked targets + lab data */}
            <div className="flex min-w-0 flex-col gap-4">
              <div className="rounded-xl border border-border bg-card/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Query</p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-7 gap-1.5 px-2 text-xs"
                    onClick={() => setReportOpen(true)}
                  >
                    <FileText className="size-3.5" />
                    Report
                  </Button>
                </div>
                <p className="mt-1 text-pretty font-medium leading-relaxed">{result.disease}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {result.diseaseContext}
                </p>
                {!result.matched && (
                  <p className="mt-2 rounded-md border border-accent/30 bg-accent/5 px-2.5 py-1.5 text-xs text-accent">
                    No exact disease match in the curated corpus — showing the closest reference
                    analysis.
                  </p>
                )}
              </div>

              <LabDataPanel
                targets={result.targets}
                lab={lab}
                weight={labWeight}
                applied={labApplied}
                onChange={setLab}
                onWeightChange={setLabWeight}
                onApply={() => setLabApplied(true)}
                onReset={() => setLabApplied(false)}
              />

              <TargetList
                targets={result.targets}
                ranked={ranked}
                selected={activeTarget?.gene ?? ""}
                onSelect={setSelectedGene}
              />
            </div>

            {/* Center: target detail + pathway */}
            <div className="flex min-w-0 flex-col gap-6">
              <Tabs defaultValue="target" className="w-full">
                <TabsList>
                  <TabsTrigger value="target">Target dossier</TabsTrigger>
                  <TabsTrigger value="pathway">Pathway map</TabsTrigger>
                  <TabsTrigger value="pipeline">Agent trace</TabsTrigger>
                </TabsList>
                <TabsContent value="target" className="mt-4">
                  {activeTarget && <TargetDetail target={activeTarget} />}
                </TabsContent>
                <TabsContent value="pathway" className="mt-4">
                  <PathwayGraphView graph={result.graph} highlightGene={activeTarget?.gene} />
                </TabsContent>
                <TabsContent value="pipeline" className="mt-4">
                  <AgentPipeline stages={result.stages} running={false} />
                  <div className="mt-4 rounded-xl border border-border bg-card/60 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Synthesis
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                      {result.narrative}
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Right: chat */}
            <div className="min-w-0 lg:sticky lg:top-[72px] lg:h-[calc(100vh-96px)]">
              <ChatPanel analysis={result} activeTarget={activeTarget} />
            </div>
          </div>
        )}
      </main>

      {result && reportData && (
        <ReportDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          title={reportData.title}
          content={reportData.content}
          disease={result.disease}
          sessionId={sessionId}
          lab={lab}
          ranked={ranked ?? reprioritize(result.targets, {}, 0)}
          orderedGenes={orderedGenes}
        />
      )}
    </div>
  )
}
