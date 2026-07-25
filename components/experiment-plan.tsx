"use client"

import { useMemo } from "react"
import type { Target } from "@/lib/types"
import { buildExperimentPlan } from "@/lib/experiments"
import { FlaskConical, Target as TargetIcon, CheckCircle2, Clock } from "lucide-react"

export function ExperimentPlanView({ target }: { target: Target }) {
  const plan = useMemo(() => buildExperimentPlan(target), [target])

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
          <TargetIcon className="h-3.5 w-3.5" />
          Working hypothesis
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{plan.hypothesis}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">Primary perturbation:</span>{" "}
          {plan.perturbation}
        </p>
      </div>

      <ol className="flex flex-col gap-3">
        {plan.steps.map((s, i) => (
          <li key={i} className="relative rounded-lg border border-border bg-secondary/30 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-primary/20 text-[11px] font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {s.phase}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {s.duration}
              </span>
            </div>
            <h4 className="mt-1.5 text-sm font-semibold">{s.title}</h4>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.objective}</p>

            <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Field label="Method" value={s.method} />
              <Field label="Readout" value={s.readout} />
              <Field label="Controls" value={s.controls} />
              <Field label="Success criterion" value={s.successCriterion} highlight />
            </dl>
          </li>
        ))}
      </ol>

      <div className="flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/5 p-3">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div>
          <span className="text-xs font-semibold text-accent">Go / no-go decision</span>
          <p className="mt-0.5 text-sm text-muted-foreground">{plan.goNoGo}</p>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <FlaskConical className="h-3.5 w-3.5" />
        Plan generated from target tractability, mechanism and compensatory-risk profile.
      </p>
    </div>
  )
}

function Field({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={highlight ? "text-xs text-foreground/90" : "text-xs text-muted-foreground"}>
        {value}
      </dd>
    </div>
  )
}
