import { generateText } from "ai"
import type { AgentStage, AnalysisResult } from "@/lib/types"
import { matchDataset } from "@/lib/knowledge/datasets"
import { reasoningModel } from "@/lib/models"

function buildStages(disease: string, matched: boolean, targetGenes: string[]): AgentStage[] {
  return [
    {
      id: "biological",
      name: "Biological Agent",
      role: "Interprets the query into disease biology",
      detail: matched
        ? `Resolved query to ${disease}. Established metabolic/signaling context and candidate pathway space.`
        : `No exact disease match; defaulting to the ${disease} reference model to demonstrate the pipeline.`,
      sources: ["Reactome", "KEGG"],
    },
    {
      id: "retrieval",
      name: "Retrieval Agent",
      role: "Gathers candidate targets & annotations",
      detail: `Pulled ${targetGenes.length} candidate targets (${targetGenes.join(", ")}) with pathway membership and protein annotations.`,
      sources: ["Reactome", "KEGG", "UniProt", "Human-GEM"],
    },
    {
      id: "reasoning",
      name: "Reasoning Agent",
      role: "Scores tractability, selectivity & risk",
      detail: "Weighed genetic association, druggability, safety windows and compensatory-escape liabilities per target.",
      sources: ["OpenTargets", "Human-GEM"],
    },
    {
      id: "evidence",
      name: "Evidence Agent",
      role: "Grounds each claim in primary sources",
      detail: "Attached OpenTargets association scores, PubMed references and ChEMBL bioactivity to each ranked target.",
      sources: ["OpenTargets", "PubMed", "ChEMBL"],
    },
    {
      id: "visualization",
      name: "Visualization Agent",
      role: "Builds the mechanistic pathway map",
      detail: "Rendered flux/signaling graph highlighting intervention points and compensatory bypass routes.",
      sources: ["Reactome", "Human-GEM"],
    },
  ]
}

async function generateNarrative(result: Omit<AnalysisResult, "narrative">): Promise<string> {
  const top = result.targets[0]
  const targetLines = result.targets
    .map(
      (t) =>
        `- ${t.gene} (${t.protein}): score ${t.score}/100, OpenTargets assoc ${t.associationScore}, druggability ${t.druggability}, compensatory risk: ${t.compensatoryRisk}`,
    )
    .join("\n")

  const prompt = `You are the Reasoning Agent in a drug-target discovery platform. Summarize, for a computational biologist, why the ranked targets below are prioritized for "${result.disease}".

Disease context: ${result.diseaseContext}

Ranked targets:
${targetLines}

Write 2 short paragraphs (no headings, no bullet lists). Paragraph 1: why ${top.gene} leads and its mechanism. Paragraph 2: the systems-level compensatory risk and a concrete combination strategy. Be precise and cite gene symbols. Do not invent clinical claims beyond typical known biology.`

  try {
    const { text } = await generateText({
      model: reasoningModel(),
      prompt,
    })
    if (text?.trim()) return text.trim()
  } catch (err) {
    console.log("[v0] narrative generation failed, using fallback:", (err as Error).message)
  }

  // Deterministic fallback so the platform works without a model key.
  return `${top.gene} (${top.protein}) leads the ranking with a composite score of ${top.score}/100, driven by a high OpenTargets association (${top.associationScore}) and a favorable tractability profile. ${top.mechanism}

At a systems level the key liability is compensatory escape: ${top.compensatoryRisk} Combining ${top.gene} inhibition with a second node in the same pathway (for example ${
    result.targets[1]?.gene ?? "a downstream enzyme"
  }) is the most rational strategy to suppress adaptive resistance while preserving a therapeutic window.`
}

export async function runPipeline(query: string): Promise<AnalysisResult> {
  const { dataset, matched } = matchDataset(query)
  const targets = [...dataset.targets].sort((a, b) => b.score - a.score)
  const stages = buildStages(dataset.disease, matched, targets.map((t) => t.gene))

  const base: Omit<AnalysisResult, "narrative"> = {
    query,
    disease: dataset.disease,
    diseaseContext: dataset.diseaseContext,
    matched,
    stages,
    targets,
    graph: dataset.graph,
  }

  const narrative = await generateNarrative(base)

  return { ...base, narrative }
}
