import type {
  BatchDiagnostics,
  ClockSummary,
  CohortResult,
  CohortSample,
  GeoDataset,
  SampleClockValue,
} from "@/lib/aging/types"
import { CLOCKS, getClock } from "@/lib/aging/knowledge"

/* -------------------------- seeded RNG ---------------------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Box–Muller standard normal. */
function gaussian(rng: () => number): number {
  let u = 0
  let v = 0
  while (u === 0) u = rng()
  while (v === 0) v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function round(n: number, d = 1): number {
  const f = 10 ** d
  return Math.round(n * f) / f
}

function pearson(xs: number[], ys: number[]): number {
  const n = xs.length
  const mx = xs.reduce((s, x) => s + x, 0) / n
  const my = ys.reduce((s, y) => s + y, 0) / n
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx
    const b = ys[i] - my
    num += a * b
    dx += a * a
    dy += b * b
  }
  return num / Math.sqrt(dx * dy || 1)
}

/* --------------------- per-clock characteristics ------------------- */
/** Simulator knobs approximating each clock's real-world behaviour. */
const CLOCK_PROFILE: Record<string, { bias: number; noise: number; accelGain: number }> = {
  horvath: { bias: -0.5, noise: 4.2, accelGain: 0.6 },
  hannum: { bias: 0.4, noise: 3.6, accelGain: 0.7 },
  phenoage: { bias: 1.1, noise: 5.6, accelGain: 1.15 },
  grimage: { bias: 2.3, noise: 3.1, accelGain: 1.35 },
  dunedinpace: { bias: 0, noise: 0.07, accelGain: 1 },
  zhang: { bias: 0.2, noise: 2.4, accelGain: 0.85 },
}

/**
 * Generate a fully deterministic cohort result for a dataset. The same dataset
 * always yields the same cohort so demo runs and reports are reproducible.
 */
export function computeCohort(dataset: GeoDataset, seedOverride?: number): CohortResult {
  const rng = mulberry32((seedOverride ?? dataset.seed) + 7)
  const [minAge, maxAge] = dataset.ageRange
  const n = Math.min(dataset.nSamples, 400) // cap for client rendering
  const batchNames = Array.from({ length: dataset.batches }, (_, i) => `B${i + 1}`)

  // Per-batch systematic offset (the effect ComBat will remove), in years.
  const batchOffsetTrue = batchNames.map(() => gaussian(rng) * 3.2)

  // A latent "true" per-sample aging signal shared across clocks (biology, not noise).
  const samples: CohortSample[] = []
  const batchCounts: Record<string, number> = {}

  for (let i = 0; i < n; i++) {
    const chronologicalAge = round(minAge + rng() * (maxAge - minAge), 0)
    const sex: "F" | "M" = rng() > 0.5 ? "F" : "M"
    const batchIdx = Math.floor(rng() * batchNames.length)
    const batch = batchNames[batchIdx]
    batchCounts[batch] = (batchCounts[batch] ?? 0) + 1

    // Shared biological acceleration signal (years), mild sex effect.
    const latentAccel = gaussian(rng) * 4 + (sex === "M" ? 1.1 : 0)

    const clocks: SampleClockValue[] = CLOCKS.map((clock) => {
      const p = CLOCK_PROFILE[clock.id]
      if (clock.type === "pace") {
        // DunedinPACE: pace ~1.0, shifted by latent accel and batch.
        const pace =
          1 +
          latentAccel * 0.028 +
          batchOffsetTrue[batchIdx] * 0.01 +
          gaussian(rng) * p.noise
        const predicted = Math.max(0.5, round(pace, 2))
        return { clockId: clock.id, predicted, acceleration: round(predicted - 1, 2) }
      }
      const predicted =
        chronologicalAge +
        p.bias +
        latentAccel * p.accelGain +
        batchOffsetTrue[batchIdx] +
        gaussian(rng) * p.noise
      const rounded = round(predicted, 1)
      return { clockId: clock.id, predicted: rounded, acceleration: round(rounded - chronologicalAge, 1) }
    })

    const grim = clocks.find((c) => c.clockId === "grimage")!.acceleration
    const pheno = clocks.find((c) => c.clockId === "phenoage")!.acceleration
    const pace = clocks.find((c) => c.clockId === "dunedinpace")!.predicted

    // Composite risks (illustrative logistic-style blends).
    const riskLogit = -3.4 + 0.11 * grim + 0.05 * pheno + 1.2 * (pace - 1) + 0.03 * (chronologicalAge - 55)
    const mortalityRisk = round((1 / (1 + Math.exp(-riskLogit))) * 100, 1)
    const morbidityIndex = Math.max(0, Math.min(100, round(50 + 2.4 * grim + 1.6 * pheno + 22 * (pace - 1), 0)))

    samples.push({ id: `${dataset.accession}_${String(i + 1).padStart(3, "0")}`, chronologicalAge, sex, batch, clocks, mortalityRisk, morbidityIndex })
  }

  /* ---- per-clock summaries ---- */
  const clockSummaries: ClockSummary[] = CLOCKS.map((clock) => {
    const preds = samples.map((s) => s.clocks.find((c) => c.clockId === clock.id)!.predicted)
    const accels = samples.map((s) => s.clocks.find((c) => c.clockId === clock.id)!.acceleration)
    const ages = samples.map((s) => s.chronologicalAge)
    if (clock.type === "pace") {
      // Pace clocks don't estimate chronological age; report vs 1.0 baseline.
      const mae = round(accels.reduce((s, a) => s + Math.abs(a), 0) / accels.length, 2)
      const sorted = [...accels].sort((a, b) => a - b)
      const medianAccel = round(sorted[Math.floor(sorted.length / 2)], 2)
      return {
        clockId: clock.id,
        mae,
        r: round(pearson(preds, ages), 2),
        medianAccel,
        fractionAccelerated: round(accels.filter((a) => a > 0).length / accels.length, 2),
      }
    }
    const mae = round(preds.reduce((s, p, i) => s + Math.abs(p - ages[i]), 0) / preds.length, 1)
    const sorted = [...accels].sort((a, b) => a - b)
    const medianAccel = round(sorted[Math.floor(sorted.length / 2)], 1)
    return {
      clockId: clock.id,
      mae,
      r: round(pearson(preds, ages), 3),
      medianAccel,
      fractionAccelerated: round(accels.filter((a) => a > 0).length / accels.length, 2),
    }
  })

  /* ---- batch diagnostics ---- */
  const meanAbsOffset = batchOffsetTrue.reduce((s, o) => s + Math.abs(o), 0) / batchOffsetTrue.length
  const batchVarianceBefore = round(Math.min(0.42, 0.06 + meanAbsOffset * 0.09), 2)
  const batchVarianceAfter = round(batchVarianceBefore * 0.12, 2)
  const batchOffsets = batchNames.map((b, i) => ({
    batch: b,
    offsetBefore: round(batchOffsetTrue[i], 1),
    offsetAfter: round(batchOffsetTrue[i] * 0.12 + gaussian(rng) * 0.2, 1),
    n: batchCounts[b] ?? 0,
  }))
  const batch: BatchDiagnostics = {
    batchVarianceBefore,
    batchVarianceAfter,
    batchOffsets,
    probeCallRate: round(0.982 + rng() * 0.015, 3),
    flaggedSamples: Math.round(n * (0.01 + rng() * 0.02)),
  }

  /* ---- cross-clock agreement (correlation of acceleration) ---- */
  const clockIds = CLOCKS.map((c) => c.id)
  const accelByClock = clockIds.map((id) => samples.map((s) => s.clocks.find((c) => c.clockId === id)!.acceleration))
  const agreementMatrix = clockIds.map((_, i) =>
    clockIds.map((__, j) => (i === j ? 1 : round(pearson(accelByClock[i], accelByClock[j]), 2))),
  )

  /* ---- narrative ---- */
  const grimSummary = clockSummaries.find((c) => c.clockId === "grimage")!
  const paceSummary = clockSummaries.find((c) => c.clockId === "dunedinpace")!
  const bestEstimator = [...clockSummaries]
    .filter((c) => getClock(c.clockId).type !== "pace")
    .sort((a, b) => a.mae - b.mae)[0]
  const narrative =
    `Across ${n} ${dataset.tissue.toLowerCase()} samples, ${getClock(bestEstimator.clockId).name} tracked chronological age most tightly ` +
    `(MAE ${bestEstimator.mae} yr, r ${bestEstimator.r}). GrimAge shows a median acceleration of ${grimSummary.medianAccel} yr and DunedinPACE a median pace of ` +
    `${round(1 + paceSummary.medianAccel, 2)} yr/yr. Batch structure explained ${Math.round(batchVarianceBefore * 100)}% of raw variance, ` +
    `reduced to ${Math.round(batchVarianceAfter * 100)}% after ComBat correction.`

  return { dataset, samples, clockSummaries, batch, clockIds, agreementMatrix, narrative }
}
