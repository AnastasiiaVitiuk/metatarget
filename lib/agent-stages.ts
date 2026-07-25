/** Client-safe metadata describing the five-agent pipeline (no server deps). */
export interface AgentStageMeta {
  id: string
  label: string
  description: string
}

export const AGENT_STAGE_META: AgentStageMeta[] = [
  {
    id: "biological",
    label: "Biological Agent",
    description: "Interprets the query into disease biology and candidate pathway space.",
  },
  {
    id: "retrieval",
    label: "Retrieval Agent",
    description: "Gathers candidate targets, pathway membership and protein annotations.",
  },
  {
    id: "reasoning",
    label: "Reasoning Agent",
    description: "Scores tractability, selectivity, safety windows and compensatory risk.",
  },
  {
    id: "evidence",
    label: "Evidence Agent",
    description: "Grounds every claim in OpenTargets, PubMed and ChEMBL sources.",
  },
  {
    id: "visualization",
    label: "Visualization Agent",
    description: "Builds the mechanistic pathway map with intervention points.",
  },
]
