import type { ProteinStructure, ProteinFold } from "@/lib/types"

/* ------------------------------------------------------------------ */
/* Amino-acid reference                                                */
/* ------------------------------------------------------------------ */

export type AAClass = "hydrophobic" | "polar" | "acidic" | "basic"

export interface AminoAcidInfo {
  code1: string
  code3: string
  name: string
  klass: AAClass
}

export const AMINO_ACIDS: AminoAcidInfo[] = [
  { code1: "A", code3: "Ala", name: "Alanine", klass: "hydrophobic" },
  { code1: "V", code3: "Val", name: "Valine", klass: "hydrophobic" },
  { code1: "L", code3: "Leu", name: "Leucine", klass: "hydrophobic" },
  { code1: "I", code3: "Ile", name: "Isoleucine", klass: "hydrophobic" },
  { code1: "P", code3: "Pro", name: "Proline", klass: "hydrophobic" },
  { code1: "F", code3: "Phe", name: "Phenylalanine", klass: "hydrophobic" },
  { code1: "M", code3: "Met", name: "Methionine", klass: "hydrophobic" },
  { code1: "W", code3: "Trp", name: "Tryptophan", klass: "hydrophobic" },
  { code1: "G", code3: "Gly", name: "Glycine", klass: "hydrophobic" },
  { code1: "S", code3: "Ser", name: "Serine", klass: "polar" },
  { code1: "T", code3: "Thr", name: "Threonine", klass: "polar" },
  { code1: "C", code3: "Cys", name: "Cysteine", klass: "polar" },
  { code1: "Y", code3: "Tyr", name: "Tyrosine", klass: "polar" },
  { code1: "N", code3: "Asn", name: "Asparagine", klass: "polar" },
  { code1: "Q", code3: "Gln", name: "Glutamine", klass: "polar" },
  { code1: "D", code3: "Asp", name: "Aspartate", klass: "acidic" },
  { code1: "E", code3: "Glu", name: "Glutamate", klass: "acidic" },
  { code1: "K", code3: "Lys", name: "Lysine", klass: "basic" },
  { code1: "R", code3: "Arg", name: "Arginine", klass: "basic" },
  { code1: "H", code3: "His", name: "Histidine", klass: "basic" },
]

const BY_CODE3 = new Map(AMINO_ACIDS.map((a) => [a.code3.toLowerCase(), a]))

export const AA_CLASS_COLOR: Record<AAClass, string> = {
  hydrophobic: "#b58bff", // lilac (theme primary family)
  polar: "#5fd3c9", // teal
  acidic: "#ff6b6b", // red
  basic: "#f2b134", // amber
}

export type SecStruct = "helix" | "sheet" | "loop"

export const SS_COLOR: Record<SecStruct, string> = {
  helix: "#a06bff", // purple
  sheet: "#f2b134", // amber
  loop: "#8a8594", // muted grey
}

export interface Residue {
  index: number // 1-based position in the model
  aa: AminoAcidInfo
  ss: SecStruct
  pos: [number, number, number]
  active?: string // functional label if this is an annotated active-site residue
}

/* ------------------------------------------------------------------ */
/* Deterministic pseudo-random                                         */
/* ------------------------------------------------------------------ */

function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Simple vector helpers on tuples */
type V3 = [number, number, number]
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s]
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
function perpFrame(dir: V3): [V3, V3] {
  const ref: V3 = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
  // p1 = normalize(cross(dir, ref))
  const p1: V3 = norm([
    dir[1] * ref[2] - dir[2] * ref[1],
    dir[2] * ref[0] - dir[0] * ref[2],
    dir[0] * ref[1] - dir[1] * ref[0],
  ])
  // p2 = cross(dir, p1)
  const p2: V3 = [
    dir[1] * p1[2] - dir[2] * p1[1],
    dir[2] * p1[0] - dir[0] * p1[2],
    dir[0] * p1[1] - dir[1] * p1[0],
  ]
  return [p1, p2]
}

/* ------------------------------------------------------------------ */
/* Backbone generation                                                 */
/* ------------------------------------------------------------------ */

function ssPlanFor(fold: ProteinFold, rand: () => number): (n: number) => SecStruct {
  // Probability of a helix vs sheet segment, by fold.
  const helixBias: Record<ProteinFold, number> = {
    gpcr: 0.95,
    transporter: 0.85,
    receptor: 0.8,
    kinase: 0.5,
    enzyme: 0.55,
  }
  const bias = helixBias[fold]
  return () => (rand() < bias ? "helix" : "sheet")
}

/**
 * Generates a compact, globular Cα trace for a protein of a given fold.
 * The geometry is illustrative (not a real PDB) but folds back on itself
 * so it reads as a believable domain rather than a straight string.
 */
export function generateBackbone(
  gene: string,
  structure: ProteinStructure,
): Residue[] {
  const rand = mulberry32(hashSeed(gene + structure.pdb))
  const pickSS = ssPlanFor(structure.fold, rand)
  const total = structure.length

  const activeByPos = new Map<number, string>()
  for (const a of structure.activeSites) activeByPos.set(a.pos, a.label)
  const forcedAA = new Map<number, string>()
  for (const a of structure.activeSites) forcedAA.set(a.pos, a.residue.toLowerCase())

  const positions: V3[] = []
  const ssList: SecStruct[] = []

  let p: V3 = [0, 0, 0]
  let dir: V3 = norm([rand() - 0.5, rand() - 0.5, rand() - 0.5])

  let i = 0
  while (i < total) {
    const remaining = total - i
    let ss: SecStruct = pickSS(i)
    let segLen: number
    if (ss === "helix") segLen = 8 + Math.floor(rand() * 8)
    else segLen = 4 + Math.floor(rand() * 4)
    segLen = Math.min(segLen, remaining)

    const [perp1, perp2] = perpFrame(dir)

    if (ss === "helix") {
      const radius = 1.7
      const rise = 1.5
      const angleStep = 1.75
      for (let k = 0; k < segLen; k++) {
        const theta = k * angleStep
        const offset = add(
          add(scale(perp1, Math.cos(theta) * radius), scale(perp2, Math.sin(theta) * radius)),
          scale(dir, k * rise),
        )
        positions.push(add(p, offset))
        ssList.push("helix")
      }
      p = add(p, scale(dir, (segLen - 1) * rise))
    } else {
      const step = 3.3
      for (let k = 0; k < segLen; k++) {
        const zig = k % 2 === 0 ? 0.7 : -0.7
        const offset = add(scale(dir, k * step), scale(perp1, zig))
        positions.push(add(p, offset))
        ssList.push("sheet")
      }
      p = add(p, scale(dir, (segLen - 1) * step))
    }
    i += segLen

    // Loop / turn: 2-3 residues that redirect the chain back toward the core
    // so the fold stays compact.
    const loopLen = Math.min(2 + Math.floor(rand() * 2), Math.max(0, total - i))
    const toCenter = norm([-p[0], -p[1], -p[2]])
    let newDir = norm([
      toCenter[0] + (rand() - 0.5) * 1.4,
      toCenter[1] + (rand() - 0.5) * 1.4,
      toCenter[2] + (rand() - 0.5) * 1.4,
    ])
    for (let k = 0; k < loopLen; k++) {
      const t = (k + 1) / (loopLen + 1)
      const d = norm([dir[0] * (1 - t) + newDir[0] * t, dir[1] * (1 - t) + newDir[1] * t, dir[2] * (1 - t) + newDir[2] * t])
      p = add(p, scale(d, 2.6))
      positions.push([...p] as V3)
      ssList.push("loop")
    }
    i += loopLen
    dir = newDir
  }

  // Center + scale to a consistent bounding size.
  const centroid: V3 = positions
    .reduce<V3>((acc, v) => add(acc, v), [0, 0, 0])
    .map((c) => c / positions.length) as V3
  let maxR = 0
  for (const v of positions) {
    const r = Math.hypot(v[0] - centroid[0], v[1] - centroid[1], v[2] - centroid[2])
    if (r > maxR) maxR = r
  }
  const targetR = 7
  const s = maxR > 0 ? targetR / maxR : 1

  const residues: Residue[] = positions.slice(0, total).map((v, idx) => {
    const pos: [number, number, number] = [
      (v[0] - centroid[0]) * s,
      (v[1] - centroid[1]) * s,
      (v[2] - centroid[2]) * s,
    ]
    const modelPos = idx + 1
    const forced = forcedAA.get(modelPos)
    const aa =
      (forced && BY_CODE3.get(forced)) ||
      AMINO_ACIDS[Math.floor(rand() * AMINO_ACIDS.length)]
    return {
      index: modelPos,
      aa,
      ss: ssList[idx],
      pos,
      active: activeByPos.get(modelPos),
    }
  })

  return residues
}
