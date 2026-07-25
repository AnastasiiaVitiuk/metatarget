import type { Target } from "@/lib/types"

export interface ExperimentStep {
  phase: string
  title: string
  objective: string
  method: string
  readout: string
  controls: string
  successCriterion: string
  duration: string
}

export interface ExperimentPlan {
  hypothesis: string
  perturbation: string
  steps: ExperimentStep[]
  goNoGo: string
}

function modality(target: Target): { perturbation: string; assay: string } {
  const t = target.tractability.toLowerCase()
  if (t.includes("gpcr") || t.includes("receptor") || t.includes("agonist")) {
    return {
      perturbation: "Receptor agonist/antagonist titration + siRNA knockdown",
      assay: "Receptor signaling reporter (cAMP / luciferase) with dose-response",
    }
  }
  if (t.includes("transporter")) {
    return {
      perturbation: "Selective transport inhibitor + CRISPR knockout",
      assay: "Radiolabeled/fluorescent substrate uptake assay",
    }
  }
  if (t.includes("kinase") || t.includes("activator")) {
    return {
      perturbation: "Tool compound (activator/inhibitor) + kinase-dead mutant",
      assay: "Phospho-substrate ELISA / Western with rescue arm",
    }
  }
  return {
    perturbation: "CRISPR knockout + small-molecule tool inhibitor",
    assay: "Enzyme-activity assay coupled to a metabolic flux readout",
  }
}

export function buildExperimentPlan(target: Target): ExperimentPlan {
  const { perturbation, assay } = modality(target)
  const highRisk = /high/i.test(target.compensatoryRisk)
  const comboGene = target.compensatoryRisk.match(/[A-Z0-9]{3,}/)?.[0]

  const steps: ExperimentStep[] = [
    {
      phase: "In vitro · Biochemical",
      title: `Confirm engagement of ${target.gene}`,
      objective: `Demonstrate direct, dose-dependent modulation of ${target.protein}.`,
      method: `${assay} on recombinant ${target.gene}; determine IC50/EC50 and use a catalytically inactive mutant as specificity control.`,
      readout: "IC50/EC50, Hill slope, selectivity ratio vs closest paralog",
      controls: "Vehicle, inactive-mutant protein, closest isoform counter-screen",
      successCriterion: "≥10× selectivity over nearest paralog and reproducible dose-response",
      duration: "2–3 weeks",
    },
    {
      phase: "Cellular · Genetic",
      title: `Validate dependency in disease-relevant cells`,
      objective: `Show that loss/modulation of ${target.gene} produces the expected phenotype.`,
      method: `${perturbation} in patient-derived or disease-model cell lines; include a CRISPR rescue (re-expression) arm to confirm on-target effect.`,
      readout: "Target-relevant functional readout + viability/phenotype panel",
      controls: "Non-targeting sgRNA, wild-type rescue, isogenic control line",
      successCriterion: "Phenotype reversed by rescue; effect absent in control genotype",
      duration: "4–6 weeks",
    },
    {
      phase: "Cellular · Mechanistic",
      title: "Map pathway response & compensation",
      objective: "Confirm the mechanistic model and detect adaptive escape.",
      method:
        "Time-course omics (RNA-seq + targeted metabolomics/phospho-proteomics) after perturbation to trace flux rerouting.",
      readout: "Pathway flux shift and compensatory-node activation signature",
      controls: "Time-matched vehicle, pathway-reporter lines",
      successCriterion: "Predicted node shifts observed; compensatory route quantified",
      duration: "5–7 weeks",
    },
    {
      phase: "In vivo · Efficacy",
      title: "Test in an animal disease model",
      objective: `Establish that ${target.gene} modulation is efficacious and tolerated in vivo.`,
      method:
        "Dose tool compound (or inducible genetic model) in a validated animal model; measure disease biomarkers with PK/PD sampling.",
      readout: "Disease biomarker(s), target-engagement PD marker, tolerability",
      controls: "Vehicle cohort, positive-control standard of care",
      successCriterion: "Significant biomarker improvement at tolerated exposure",
      duration: "8–12 weeks",
    },
  ]

  if (highRisk) {
    steps.splice(3, 0, {
      phase: "Cellular · Combination",
      title: `Pre-empt resistance with a combination arm`,
      objective: `Test whether co-targeting ${comboGene ?? "the compensatory node"} suppresses adaptive escape.`,
      method: `Combine ${target.gene} perturbation with modulation of ${comboGene ?? "the compensatory node"}; assess synergy (Bliss/Loewe).`,
      readout: "Combination index, durability of phenotype vs monotherapy",
      controls: "Each single agent, vehicle",
      successCriterion: "Synergy (CI < 0.8) and delayed/blunted resistance",
      duration: "4–6 weeks",
    })
  }

  return {
    hypothesis: `Modulating ${target.gene} (${target.protein}) produces a disease-modifying effect via ${target.mechanism.split(".")[0].toLowerCase()}.`,
    perturbation,
    goNoGo: highRisk
      ? `Proceed only if the combination arm with ${comboGene ?? "the compensatory node"} maintains efficacy; monotherapy alone risks rapid escape.`
      : "Proceed to lead optimization if in vivo biomarker improvement is achieved at a tolerated exposure with clean on-target rescue.",
    steps,
  }
}
