/** Domain model for MetaClock — DNA methylation biological-age analysis. */

export type ClockType = "estimator" | "phenotypic" | "mortality" | "pace"

export interface AgingClock {
  id: string
  name: string
  author: string
  year: number
  type: ClockType
  /** Number of CpG probes in the trained model. */
  nCpGs: number
  tissue: string
  unit: string
  /** Which token drives the clock's accent color (chart-1..5). */
  chart: 1 | 2 | 3 | 4 | 5
  summary: string
  /** Short description of what the clock's residual (acceleration) means clinically. */
  interpretation: string
}

export interface GeoDataset {
  key: string
  accession: string
  title: string
  tissue: string
  platform: "Illumina 450K" | "Illumina EPIC"
  nSamples: number
  ageRange: [number, number]
  batches: number
  description: string
  /** Realistic per-cohort noise / signal knobs used by the deterministic simulator. */
  seed: number
}

/** Per-clock estimate for a single biological sample. */
export interface SampleClockValue {
  clockId: string
  /** Predicted biological / phenotypic age (or pace for DunedinPACE). */
  predicted: number
  /** Age acceleration = residual vs chronological age (pace clocks: value − 1). */
  acceleration: number
}

export interface CohortSample {
  id: string
  chronologicalAge: number
  sex: "F" | "M"
  batch: string
  clocks: SampleClockValue[]
  /** Composite 10-year mortality risk (%) blended from mortality-informed clocks. */
  mortalityRisk: number
  /** Composite morbidity index (0–100), higher = more accelerated. */
  morbidityIndex: number
}

/** Aggregate accuracy + acceleration stats for one clock across the cohort. */
export interface ClockSummary {
  clockId: string
  /** Mean absolute error vs chronological age (years). */
  mae: number
  /** Pearson correlation with chronological age. */
  r: number
  /** Median age acceleration (years) — cohort-level aging signal. */
  medianAccel: number
  /** Fraction of samples with positive acceleration. */
  fractionAccelerated: number
}

export interface BatchDiagnostics {
  /** Variance in raw predictions explained by batch, before correction (0–1). */
  batchVarianceBefore: number
  /** After ComBat-style correction (0–1). */
  batchVarianceAfter: number
  /** Per-batch mean offset (years) removed during normalization. */
  batchOffsets: { batch: string; offsetBefore: number; offsetAfter: number; n: number }[]
  /** QC: fraction of probes passing detection p-value. */
  probeCallRate: number
  /** QC: samples flagged as outliers on control-probe PCA. */
  flaggedSamples: number
}

export interface CohortResult {
  dataset: GeoDataset
  samples: CohortSample[]
  clockSummaries: ClockSummary[]
  batch: BatchDiagnostics
  /** Cross-clock correlation matrix (acceleration), row/col order = clockIds. */
  clockIds: string[]
  agreementMatrix: number[][]
  /** One-line synthesized takeaway. */
  narrative: string
}

export type Phase = "idle" | "running" | "complete"
