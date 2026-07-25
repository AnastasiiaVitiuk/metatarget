import type { Target } from "@/lib/types"

/** A single row of the user's proprietary experimental data for one gene. */
export interface LabEntry {
  /** −1 (no dependency) … +1 (strong dependency): e.g. CRISPR/knockdown lethality */
  dependency: number
  /** log2 fold-change of expression in disease vs. normal (−3 … +3) */
  expressionLog2Fc: number
  /** free-text assay note */
  note: string
  /** whether the user has entered any data for this gene */
  filled: boolean
}

export type LabData = Record<string, LabEntry>

export interface RankedTarget {
  target: Target
  baseScore: number
  adjustedScore: number
  delta: number
  userEvidence: number | null
  rank: number
  baseRank: number
}

export function emptyEntry(): LabEntry {
  return { dependency: 0, expressionLog2Fc: 0, note: "", filled: false }
}

/** Combine a lab entry into a single [-1, 1] evidence value. */
export function userEvidenceScore(e: LabEntry): number {
  const expr = Math.max(-1, Math.min(1, e.expressionLog2Fc / 3))
  // Dependency weighted a bit more heavily than expression.
  return Math.max(-1, Math.min(1, e.dependency * 0.6 + expr * 0.4))
}

/**
 * Re-rank targets by blending the platform composite score with the user's
 * proprietary evidence. `weight` (0..1) sets how much to trust the lab data.
 */
export function reprioritize(targets: Target[], lab: LabData, weight: number): RankedTarget[] {
  const baseSorted = [...targets].sort((a, b) => b.score - a.score)
  const baseRankByGene = new Map(baseSorted.map((t, i) => [t.gene, i + 1]))

  const rows = targets.map((t) => {
    const entry = lab[t.gene]
    const hasData = entry?.filled
    const ev = hasData ? userEvidenceScore(entry) : null
    // Shift the score by up to ±22 points scaled by trust weight.
    const adjustment = ev === null ? 0 : ev * 22 * weight
    const adjustedScore = Math.max(0, Math.min(100, Math.round(t.score + adjustment)))
    return {
      target: t,
      baseScore: t.score,
      adjustedScore,
      delta: adjustedScore - t.score,
      userEvidence: ev,
      baseRank: baseRankByGene.get(t.gene) ?? 0,
      rank: 0,
    }
  })

  rows.sort((a, b) => b.adjustedScore - a.adjustedScore)
  rows.forEach((r, i) => (r.rank = i + 1))
  return rows
}

export function hasAnyLabData(lab: LabData): boolean {
  return Object.values(lab).some((e) => e.filled)
}
