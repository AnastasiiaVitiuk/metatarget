export type SourceId =
  | "Reactome"
  | "KEGG"
  | "OpenTargets"
  | "UniProt"
  | "Human-GEM"
  | "PubMed"
  | "ChEMBL"

export type AgentId =
  | "biological"
  | "retrieval"
  | "reasoning"
  | "evidence"
  | "visualization"

export interface AgentStage {
  id: AgentId
  name: string
  role: string
  detail: string
  sources: SourceId[]
}

export interface EvidenceItem {
  source: SourceId
  id: string
  title: string
  detail: string
  /** 0-1 strength of this evidence line */
  strength: number
  year?: number
}

export interface KnownDrug {
  name: string
  chemblId: string
  phase: string
  moa: string
  status: "approved" | "clinical" | "preclinical"
}

export interface ReasoningFactor {
  label: string
  weight: number // 0-1 contribution to score
  direction: "supports" | "cautions"
  detail: string
}

export interface Target {
  gene: string
  protein: string
  uniprot: string
  /** Overall composite druggability + association score, 0-100 */
  score: number
  associationScore: number // OpenTargets, 0-1
  druggability: number // 0-1
  safety: number // 0-1 (higher = safer)
  tractability: string
  expression: string
  pathways: { source: SourceId; name: string; id: string }[]
  summary: string
  mechanism: string
  reasoningFactors: ReasoningFactor[]
  evidence: EvidenceItem[]
  knownDrugs: KnownDrug[]
  compensatoryRisk: string
}

export interface GraphNode {
  id: string
  label: string
  type: "target" | "metabolite" | "enzyme" | "regulator" | "compensatory"
  x: number
  y: number
  highlight?: boolean
  status?: "normal" | "inhibited" | "upregulated"
}

export interface GraphEdge {
  from: string
  to: string
  type: "activates" | "inhibits" | "converts" | "compensates"
  label?: string
  animated?: boolean
}

export interface PathwayGraph {
  title: string
  description: string
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export interface AnalysisResult {
  query: string
  disease: string
  diseaseContext: string
  matched: boolean
  stages: AgentStage[]
  targets: Target[]
  graph: PathwayGraph
  narrative: string
  createdAt?: string
  id?: string
}
