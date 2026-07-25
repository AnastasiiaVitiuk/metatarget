"use client"

import useSWR from "swr"
import {
  Dna,
  Activity,
  FlaskConical,
  FileText,
  Clock,
  ArrowRight,
  Boxes,
  Network,
  Microscope,
  ShieldCheck,
} from "lucide-react"
import { SearchPanel } from "@/components/search-panel"
import { diseaseCatalog } from "@/lib/knowledge/datasets"
import { AGENT_STAGE_META } from "@/lib/agent-stages"

interface HistoryAnalysis {
  id: string
  query: string
  disease: string | null
  createdAt: string
  targetCount: number
}
interface HistoryReport {
  id: string
  title: string
  disease: string | null
  createdAt: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const DISEASE_ICONS = [Activity, Dna, Network, Boxes, Microscope]

export function HomeDashboard({
  onSubmit,
  sessionId,
}: {
  onSubmit: (query: string) => void
  sessionId: string
}) {
  const catalog = diseaseCatalog()
  const { data } = useSWR<{ analyses: HistoryAnalysis[]; reports: HistoryReport[] }>(
    sessionId ? `/api/history?sessionId=${encodeURIComponent(sessionId)}` : null,
    fetcher,
    { revalidateOnFocus: false },
  )
  const analyses = data?.analyses ?? []
  const reports = data?.reports ?? []

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 py-8">
      {/* Hero + search */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <SearchPanel onSubmit={onSubmit} loading={false} />
      </section>

      {/* Disease catalog */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Explore a disease area</h2>
          <span className="text-xs text-muted-foreground">Curated metabolic & mitochondrial models</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.map((d, i) => {
            const Icon = DISEASE_ICONS[i % DISEASE_ICONS.length]
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onSubmit(d.exampleQuery)}
                className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-pretty text-sm font-semibold leading-tight">{d.disease}</h3>
                </div>
                <p className="text-pretty text-xs leading-relaxed text-muted-foreground">{d.blurb}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {d.topGenes.map((g) => (
                    <span
                      key={g}
                      className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-secondary-foreground"
                    >
                      {g}
                    </span>
                  ))}
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100">
                  Analyze {d.targetCount} targets <ArrowRight className="size-3.5" />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Recent activity */}
      {(analyses.length > 0 || reports.length > 0) && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Clock className="size-4 text-muted-foreground" /> Recent analyses
            </h2>
            <div className="flex flex-col gap-2">
              {analyses.length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                  Your recent analyses will appear here.
                </p>
              )}
              {analyses.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onSubmit(a.query)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left transition hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.disease ?? a.query}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.query}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                    <span>{a.targetCount} targets</span>
                    <span>{timeAgo(a.createdAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <FileText className="size-4 text-muted-foreground" /> Saved reports
            </h2>
            <div className="flex flex-col gap-2">
              {reports.length === 0 && (
                <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground">
                  Generate a report from any analysis to save it to your workspace.
                </p>
              )}
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{r.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.disease}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(r.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold tracking-tight">The agent pipeline</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AGENT_STAGE_META.map((s, i) => (
            <div key={s.id} className="flex gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                {i + 1}
              </span>
              <div>
                <h3 className="text-sm font-semibold">{s.label}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust footer */}
      <section className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-secondary/40 px-5 py-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" /> Every claim grounded in a cited source
        </span>
        <span className="flex items-center gap-1.5">
          <FlaskConical className="size-3.5 text-primary" /> Lab-ready validation plans
        </span>
        <span className="flex items-center gap-1.5">
          <Network className="size-3.5 text-primary" /> Systems-level pathway reasoning
        </span>
      </section>
    </div>
  )
}
