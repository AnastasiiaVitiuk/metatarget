import {
  streamText,
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
} from "ai"
import { chatModel } from "@/lib/models"
import { fallbackAnswer } from "@/lib/chat-fallback"

export const maxDuration = 60

interface ChatContext {
  disease?: string
  diseaseContext?: string
  targetGene?: string
  targetSummary?: string
  targetGenes?: string[]
}

interface ChatBody {
  messages: UIMessage[]
  context?: ChatContext
}

function lastUserText(messages: UIMessage[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user")
  if (!last) return ""
  return last.parts
    .filter((p) => p.type === "text")
    .map((p) => (p as { text: string }).text)
    .join(" ")
}

export async function POST(req: Request) {
  const { messages, context }: ChatBody = await req.json()

  const focus = context?.targetGene
    ? `The user is currently focused on the target ${context.targetGene}. ${context.targetSummary ?? ""}`
    : context?.targetGenes?.length
      ? `Ranked candidate targets in view: ${context.targetGenes.join(", ")}.`
      : ""

  const system = `You are MetaTarget, the reasoning assistant of a multi-agent drug-target discovery platform.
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

  const modelMessages = await convertToModelMessages(messages)

  // A flag flipped by streamText's onError. Provider errors (e.g. AI Gateway
  // "requires a credit card" 403) surface here as a stream error rather than a
  // throw, so we detect them and emit a grounded fallback instead of a dead
  // stream. When the model works normally, this callback never fires.
  let modelFailed = false

  const result = streamText({
    model: chatModel(),
    system,
    messages: modelMessages,
    onError: ({ error }) => {
      modelFailed = true
      console.log("[v0] chat model unavailable, using fallback:", (error as Error)?.message)
    },
  })

  const stream = createUIMessageStream({
    async execute({ writer }) {
      let gotText = false
      // Forward the model's UI chunks. Skip error chunks; we handle those with
      // the fallback below so the user always gets a useful answer.
      try {
        for await (const chunk of result.toUIMessageStream()) {
          const type = (chunk as { type?: string }).type
          if (type === "error") continue
          if (type === "text-delta") gotText = true
          writer.write(chunk)
        }
      } catch (err) {
        modelFailed = true
        console.log("[v0] chat stream threw, using fallback:", (err as Error)?.message)
      }

      if (modelFailed || !gotText) {
        const text = fallbackAnswer(lastUserText(messages), context)
        const id = "fallback-" + Date.now()
        writer.write({ type: "text-start", id })
        for (const word of text.split(/(\s+)/)) {
          if (word) writer.write({ type: "text-delta", id, delta: word })
        }
        writer.write({ type: "text-end", id })
      }
    },
  })

  return createUIMessageStreamResponse({ stream })
}
