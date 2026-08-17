import type { AgingClock, GeoDataset } from "@/lib/aging/types"

/* ------------------------------------------------------------------ */
/* DNA methylation aging clocks — the V1 clock library                 */
/* ------------------------------------------------------------------ */

export const CLOCKS: AgingClock[] = [
  {
    id: "horvath",
    name: "Horvath",
    author: "Horvath",
    year: 2013,
    type: "estimator",
    nCpGs: 353,
    tissue: "Pan-tissue",
    unit: "years",
    chart: 1,
    summary:
      "The original multi-tissue epigenetic clock. An elastic-net model trained across 51 tissue types to estimate chronological age from 353 CpGs.",
    interpretation:
      "Acceleration reflects tissue-agnostic epigenetic aging; a robust, well-calibrated baseline but weakly tied to mortality.",
  },
  {
    id: "hannum",
    name: "Hannum",
    author: "Hannum",
    year: 2013,
    type: "estimator",
    nCpGs: 71,
    tissue: "Whole blood",
    unit: "years",
    chart: 3,
    summary:
      "A compact blood-based clock (71 CpGs) trained on chronological age with adjustment for blood cell composition.",
    interpretation:
      "Blood-specific age estimate; acceleration tracks immune and hematopoietic aging.",
  },
  {
    id: "phenoage",
    name: "PhenoAge",
    author: "Levine",
    year: 2018,
    type: "phenotypic",
    nCpGs: 513,
    tissue: "Whole blood",
    unit: "years",
    chart: 2,
    summary:
      "Trained on a composite clinical phenotype (albumin, creatinine, CRP, glucose, WBC…) rather than age alone, capturing physiological decline.",
    interpretation:
      "Acceleration is strongly associated with all-cause mortality, disease count and physical decline.",
  },
  {
    id: "grimage",
    name: "GrimAge",
    author: "Lu",
    year: 2019,
    type: "mortality",
    nCpGs: 1030,
    tissue: "Whole blood",
    unit: "years",
    chart: 4,
    summary:
      "A mortality-optimized clock composed of DNAm surrogates for plasma proteins and smoking pack-years, then regressed on time-to-death.",
    interpretation:
      "The strongest single-clock predictor of lifespan; acceleration maps directly onto excess mortality hazard.",
  },
  {
    id: "dunedinpace",
    name: "DunedinPACE",
    author: "Belsky",
    year: 2022,
    type: "pace",
    nCpGs: 173,
    tissue: "Whole blood",
    unit: "years / year",
    chart: 5,
    summary:
      "Estimates the current pace of biological aging (years of physiological decline per calendar year) from a single blood sample.",
    interpretation:
      "A value above 1.0 means aging faster than one year per year — a real-time responsiveness readout for interventions.",
  },
  {
    id: "zhang",
    name: "Zhang",
    author: "Zhang",
    year: 2019,
    type: "mortality",
    nCpGs: 514,
    tissue: "Whole blood",
    unit: "years",
    chart: 4,
    summary:
      "A high-precision predictor trained on ~13,000 samples, engineered for low technical noise and strong mortality discrimination.",
    interpretation:
      "Low measurement error makes it well-suited to detecting small acceleration shifts in intervention studies.",
  },
]

export const CLOCK_MAP = new Map(CLOCKS.map((c) => [c.id, c]))

export function getClock(id: string): AgingClock {
  const c = CLOCK_MAP.get(id)
  if (!c) throw new Error(`Unknown clock ${id}`)
  return c
}

/* ------------------------------------------------------------------ */
/* Public GEO methylation cohorts — build & demo against these first   */
/* ------------------------------------------------------------------ */

export const DATASETS: GeoDataset[] = [
  {
    key: "gse40279",
    accession: "GSE40279",
    title: "Hannum — whole-blood methylome across the human lifespan",
    tissue: "Whole blood",
    platform: "Illumina 450K",
    nSamples: 656,
    ageRange: [19, 101],
    batches: 4,
    description:
      "The foundational aging-clock cohort: 656 healthy adults spanning eight decades, ideal for calibrating and stress-testing chronological-age estimators.",
    seed: 40279,
  },
  {
    key: "gse87571",
    accession: "GSE87571",
    title: "Johansson — population blood methylation (Northern Sweden)",
    tissue: "Whole blood",
    platform: "Illumina 450K",
    nSamples: 732,
    ageRange: [14, 94],
    batches: 6,
    description:
      "A large population cohort with a wide age span and pronounced plate/batch structure — a good workout for batch-effect diagnostics.",
    seed: 87571,
  },
  {
    key: "gse41169",
    accession: "GSE41169",
    title: "Horvath validation — schizophrenia case/control blood",
    tissue: "Whole blood",
    platform: "Illumina 450K",
    nSamples: 95,
    ageRange: [18, 65],
    batches: 2,
    description:
      "A compact case/control cohort useful for a fast pilot run and for observing disease-associated age acceleration.",
    seed: 41169,
  },
  {
    key: "gse64495",
    accession: "GSE64495",
    title: "Multi-tissue methylation reference panel",
    tissue: "Multi-tissue",
    platform: "Illumina 450K",
    nSamples: 113,
    ageRange: [0, 94],
    batches: 3,
    description:
      "Spans neonates to the very old across several tissues — pressure-tests pan-tissue calibration at the extremes of the age range.",
    seed: 64495,
  },
]

export function getDataset(key: string): GeoDataset | undefined {
  return DATASETS.find((d) => d.key === key)
}

/** Client-safe pipeline stage metadata (upload → report). */
export interface PipelineStageMeta {
  id: string
  label: string
  description: string
}

export const PIPELINE_STAGES: PipelineStageMeta[] = [
  {
    id: "ingest",
    label: "Ingest & parse",
    description: "Reads the IDAT / beta-value matrix and sample sheet, resolving probes to the reference manifest.",
  },
  {
    id: "qc",
    label: "Quality control",
    description: "Detection p-value filtering, control-probe PCA and sex checks flag low-quality samples and probes.",
  },
  {
    id: "normalize",
    label: "Normalize & batch-correct",
    description: "Functional normalization then ComBat removes plate/array batch structure before clock inference.",
  },
  {
    id: "infer",
    label: "Run aging clocks",
    description: "The normalized matrix is passed through each clock's CpG model to predict biological age.",
  },
  {
    id: "report",
    label: "Score & report",
    description: "Computes age acceleration, mortality and morbidity risk, and cross-clock agreement diagnostics.",
  },
]
