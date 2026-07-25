import { streamText, convertToModelMessages, type UIMessage } from "ai"
import { MODEL } from "@/lib/pipeline"

export const maxDuration = 60

interface ChatBody {
  messages: UIMessage[]
  context?: {
    disease?: string
    diseaseContext?: string
    targetGene?: string
    targetSummary?: string
    targetGenes?: string[]
  }
}

export async function POST(req: Request) {
  const { messages, context }: ChatBody = await req.json()

  const focus = context?.targetGene
    ? `The user is currently focused on the target ${context.targetGene}. ${context.targetSummary ?? ""}`
    : context?.targetGenes?.length
      ? `Ranked candidate targets in view: ${context.targetGenes.join(", ")}.`
      : ""

  const system = `You are Helix, the reasoning assistant of a multi-agent drug-target discovery platform.
Your knowledge is grounded in Reactome, KEGG, OpenTargets, UniProt, Human-GEM, PubMed and ChEMBL.

Current analysis context:
Disease: ${context?.disease ?? "unspecified"}
${context?.diseaseContext ?? ""}
${focus}

Guidelines:
- Answer as a precise computational-biology collaborator. Use gene symbols and mechanism.
- When you reference evidence, name the source (e.g. "per OpenTargets" or "PubMed").
- Be concise: short paragraphs, no marketing language.
- If asked to plan an experiment, give concrete assays, controls and readouts.
- Never fabricate specific clinical trial results or exact statistics you are unsure of; describe them qualitatively instead.`

  const result = streamText({
    model: MODEL,
    system,
    messages: convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
