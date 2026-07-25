import type { SourceId } from "@/lib/types"

export const SOURCE_META: Record<SourceId, { label: string; color: string; kind: string }> = {
  Reactome: { label: "Reactome", color: "var(--chart-1)", kind: "Pathways" },
  KEGG: { label: "KEGG", color: "var(--chart-5)", kind: "Pathways" },
  OpenTargets: { label: "OpenTargets", color: "var(--chart-3)", kind: "Associations" },
  UniProt: { label: "UniProt", color: "var(--chart-2)", kind: "Proteins" },
  "Human-GEM": { label: "Human-GEM", color: "var(--chart-5)", kind: "Metabolic model" },
  PubMed: { label: "PubMed", color: "var(--chart-2)", kind: "Literature" },
  ChEMBL: { label: "ChEMBL", color: "var(--chart-4)", kind: "Bioactivity" },
}

export const ALL_SOURCES: SourceId[] = [
  "Reactome",
  "KEGG",
  "OpenTargets",
  "UniProt",
  "Human-GEM",
  "PubMed",
  "ChEMBL",
]

export function getSessionId(): string {
  if (typeof window === "undefined") return "server"
  const key = "helix-session-id"
  let id = window.localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    window.localStorage.setItem(key, id)
  }
  return id
}
