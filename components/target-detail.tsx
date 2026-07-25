"use client"

import { ShieldCheck, AlertTriangle, FlaskConical, ExternalLink } from "lucide-react"
import type { Target } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SourceBadge } from "@/components/source-badge"
import { ProteinViewer } from "@/components/protein-viewer"
import { ExperimentPlan } from "@/components/experiment-plan"
import { cn } from "@/lib/utils"

const DRUG_STATUS: Record<string, string> = {
  approved: "text-primary border-primary/40 bg-primary/10",
  clinical: "text-accent border-accent/40 bg-accent/10",
  preclinical: "text-muted-foreground border-border bg-secondary/40",
}

export function TargetDetail({ target }: { target: Target }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card/60 p-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-mono text-xl font-semibold">{target.gene}</h2>
            <span className="rounded-md border border-border bg-secondary/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {target.uniprot}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{target.protein}</p>
        </div>
        <div className="flex items-center gap-3 text-right">
          <div>
            <div className="text-2xl font-semibold tabular-nums text-primary">{target.score}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              composite
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <Chip icon={FlaskConical} label={target.tractability} />
        <Chip icon={ShieldCheck} label={`Safety ${Math.round(target.safety * 100)}`} />
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="structure">Structure</TabsTrigger>
          <TabsTrigger value="reasoning">Reasoning</TabsTrigger>
          <TabsTrigger value="evidence">Evidence</TabsTrigger>
          <TabsTrigger value="drugs">Drugs</TabsTrigger>
          <TabsTrigger value="experiments">Lab plan</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-3 flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-foreground/90">{target.summary}</p>
          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Mechanism
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{target.mechanism}</p>
          </div>
          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Expression
            </h3>
            <p className="text-sm text-muted-foreground">{target.expression}</p>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pathway membership
            </h3>
            <div className="flex flex-col gap-1.5">
              {target.pathways.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <SourceBadge source={p.source} />
                    <span className="text-sm">{p.name}</span>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{p.id}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/5 p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <span className="text-xs font-semibold text-accent">Compensatory risk</span>
              <p className="mt-0.5 text-sm text-muted-foreground">{target.compensatoryRisk}</p>
            </div>
          </div>
        </TabsContent>

        {/* Structure */}
        <TabsContent value="structure" className="mt-3 flex flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            Live 3D model of {target.gene} ({target.structure.pdb}). Drag to rotate, scroll to zoom.
            Switch representation and hover the highlighted spheres to inspect catalytic residues.
          </p>
          <ProteinViewer structure={target.structure} gene={target.gene} />
        </TabsContent>

        {/* Reasoning */}
        <TabsContent value="reasoning" className="mt-3 flex flex-col gap-2">
          <p className="text-xs text-muted-foreground">
            The Reasoning Agent weighed the following factors to produce the composite score.
          </p>
          {target.reasoningFactors.map((f) => (
            <div key={f.label} className="rounded-lg border border-border bg-secondary/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      f.direction === "supports" ? "bg-primary" : "bg-destructive",
                    )}
                  />
                  <span className="text-sm font-medium">{f.label}</span>
                </div>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {f.direction === "supports" ? "+" : "−"}
                  {Math.round(f.weight * 100)}
                </span>
              </div>
              <p className="mt-1 pl-4 text-xs leading-relaxed text-muted-foreground">{f.detail}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full",
                    f.direction === "supports" ? "bg-primary/70" : "bg-destructive/70",
                  )}
                  style={{ width: `${f.weight * 100}%` }}
                />
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Evidence */}
        <TabsContent value="evidence" className="mt-3 flex flex-col gap-2">
          {target.evidence.map((e) => (
            <div key={`${e.source}-${e.id}`} className="rounded-lg border border-border bg-secondary/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <SourceBadge source={e.source} />
                <div className="flex items-center gap-2">
                  {e.year && <span className="text-xs text-muted-foreground">{e.year}</span>}
                  <span className="font-mono text-[11px] text-muted-foreground">{e.id}</span>
                </div>
              </div>
              <p className="mt-1.5 text-sm font-medium leading-snug">{e.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{e.detail}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  strength
                </span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary/70"
                    style={{ width: `${e.strength * 100}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  {e.strength.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Drugs */}
        <TabsContent value="drugs" className="mt-3 flex flex-col gap-2">
          {target.knownDrugs.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No modulators recorded in ChEMBL for this target.
            </p>
          )}
          {target.knownDrugs.map((d) => (
            <div
              key={d.chemblId}
              className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{d.name}</span>
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-medium capitalize",
                      DRUG_STATUS[d.status],
                    )}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{d.moa}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs text-muted-foreground">{d.phase}</span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                  {d.chemblId}
                  <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </div>
          ))}
        </TabsContent>

        {/* Lab plan */}
        <TabsContent value="experiments" className="mt-3">
          <ExperimentPlan target={target} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Chip({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs text-muted-foreground">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  )
}
