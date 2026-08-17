"use client"

import { useState, useCallback, useMemo } from "react"
import { FileText } from "lucide-react"
import type { CohortResult, GeoDataset, Phase } from "@/lib/aging/types"
import { computeCohort } from "@/lib/aging/compute"
import { AgingHeader } from "@/components/aging/aging-header"
import { DatasetDashboard } from "@/components/aging/dataset-dashboard"
import { AnalysisPipeline } from "@/components/aging/analysis-pipeline"
import { CohortOverview } from "@/components/aging/cohort-overview"
import { ClockAgreement } from "@/components/aging/clock-agreement"
import { BatchDiagnostics } from "@/components/aging/batch-diagnostics"
import { SampleTable } from "@/components/aging/sample-table"
import { SampleDossier } from "@/components/aging/sample-dossier"
import { ClockLibrary } from "@/components/aging/clock-library"
import { ReportDialog } from "@/components/aging/report-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"

export function AgingWorkspace() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [result, setResult] = useState<CohortResult | null>(null)
  const [datasetLabel, setDatasetLabel] = useState<string>("")
  const [selectedClock, setSelectedClock] = useState("grimage")
  const [selectedSample, setSelectedSample] = useState<string>("")
  const [reportOpen, setReportOpen] = useState(false)

  const runAnalysis = useCallback(async (dataset: GeoDataset) => {
    setPhase("running")
    setResult(null)
    setSelectedSample("")
    setDatasetLabel(dataset.accession)

    const started = Date.now()
    const computed = computeCohort(dataset)
    // Pace the pipeline animation so the five stages read as deliberate work.
    const elapsed = Date.now() - started
    const min = 3900
    if (elapsed < min) await new Promise((r) => setTimeout(r, min - elapsed))

    setResult(computed)
    setSelectedSample(computed.samples[0]?.id ?? "")
    setSelectedClock("grimage")
    setPhase("complete")
  }, [])

  const reset = useCallback(() => {
    setPhase("idle")
    setResult(null)
    setSelectedSample("")
  }, [])

  const activeSample = useMemo(
    () => result?.samples.find((s) => s.id === selectedSample) ?? result?.samples[0] ?? null,
    [result, selectedSample],
  )

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AgingHeader onHome={reset} onReset={phase !== "idle" || result ? reset : undefined} />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 md:px-6">
        {phase === "idle" && !result && <DatasetDashboard onRun={runAnalysis} />}

        {phase === "running" && (
          <section className="flex flex-1 flex-col justify-center py-8">
            <div className="mx-auto w-full max-w-2xl">
              <AnalysisPipeline running datasetLabel={datasetLabel} />
            </div>
          </section>
        )}

        {phase === "complete" && result && (
          <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)_360px] xl:grid-cols-[360px_minmax(0,1fr)_400px]">
            {/* Left: cohort summary + clock selector */}
            <div className="flex min-w-0 flex-col gap-4">
              <div className="rounded-xl border border-border bg-card/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Cohort</p>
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
                <p className="mt-1 font-mono text-sm font-semibold text-primary">{result.dataset.accession}</p>
                <p className="mt-0.5 text-pretty text-sm font-medium leading-snug">{result.dataset.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                  <span className="rounded-md bg-secondary px-1.5 py-0.5">{result.samples.length} samples</span>
                  <span className="rounded-md bg-secondary px-1.5 py-0.5">{result.dataset.tissue}</span>
                  <span className="rounded-md bg-secondary px-1.5 py-0.5">{result.dataset.platform}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{result.narrative}</p>
              </div>

              <div>
                <p className="mb-2 px-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                  Clock — drives charts
                </p>
                <ClockLibrary compact selected={selectedClock} onSelect={setSelectedClock} />
              </div>
            </div>

            {/* Center: analysis tabs */}
            <div className="flex min-w-0 flex-col gap-6">
              <Tabs defaultValue="cohort" className="w-full">
                <TabsList>
                  <TabsTrigger value="cohort">Cohort</TabsTrigger>
                  <TabsTrigger value="agreement">Clock agreement</TabsTrigger>
                  <TabsTrigger value="batch">Batch QC</TabsTrigger>
                  <TabsTrigger value="samples">Samples</TabsTrigger>
                  <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
                </TabsList>
                <TabsContent value="cohort" className="mt-4">
                  <CohortOverview
                    result={result}
                    clockId={selectedClock}
                    selectedSample={activeSample?.id}
                    onSelectSample={setSelectedSample}
                  />
                </TabsContent>
                <TabsContent value="agreement" className="mt-4">
                  <ClockAgreement result={result} onSelectClock={setSelectedClock} />
                </TabsContent>
                <TabsContent value="batch" className="mt-4">
                  <BatchDiagnostics result={result} />
                </TabsContent>
                <TabsContent value="samples" className="mt-4">
                  <SampleTable result={result} selectedSample={activeSample?.id} onSelect={setSelectedSample} />
                </TabsContent>
                <TabsContent value="pipeline" className="mt-4">
                  <AnalysisPipeline running={false} datasetLabel={result.dataset.accession} />
                  <div className="mt-4 rounded-xl border border-border bg-card/60 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Synthesis</h3>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/90">{result.narrative}</p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Right: sample dossier */}
            <div className="min-w-0 lg:sticky lg:top-[72px] lg:h-[calc(100vh-96px)]">
              <SampleDossier sample={activeSample} />
            </div>
          </div>
        )}
      </main>

      {result && <ReportDialog open={reportOpen} onOpenChange={setReportOpen} result={result} />}
    </div>
  )
}
