"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, MessageSquare, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { AnalysisResult, Target } from "@/lib/types"

interface ChatContext {
  disease?: string
  diseaseContext?: string
  targetGene?: string
  targetSummary?: string
  targetGenes?: string[]
}

export function ChatPanel({
  analysis,
  activeTarget,
}: {
  analysis: AnalysisResult | null
  activeTarget: Target | null
}) {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const busy = status === "submitted" || status === "streaming"

  const context: ChatContext = {
    disease: analysis?.disease,
    diseaseContext: analysis?.diseaseContext,
    targetGene: activeTarget?.gene,
    targetSummary: activeTarget?.summary,
    targetGenes: analysis?.targets.map((t) => t.gene),
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  function send(text: string) {
    if (!text.trim() || busy) return
    sendMessage({ text }, { body: { context } })
    setInput("")
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    send(input)
  }

  const suggestions = activeTarget
    ? [
        `Design a CRISPR knockout experiment to validate ${activeTarget.gene}`,
        `What resistance mechanisms should I expect with ${activeTarget.gene} inhibition?`,
        `Compare ${activeTarget.gene} to the other ranked targets`,
      ]
    : [
        "Explain the top target's mechanism in simple terms",
        "What combination therapy reduces compensatory escape?",
        "Which target has the strongest human genetic evidence?",
      ]

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card/60">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <MessageSquare className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">Ask MetaTarget</h2>
        {activeTarget && (
          <span className="ml-auto rounded-md border border-border bg-secondary/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {activeTarget.gene}
          </span>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Ask about mechanism, evidence, or experiment design. Answers are grounded in the
              current analysis context.
            </p>
            <div className="flex flex-col gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={busy}
                  className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-left text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = m.parts
            .filter((p) => p.type === "text")
            .map((p) => (p as { text: string }).text)
            .join("")
          return (
            <div
              key={m.id}
              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-xl rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
                    : "max-w-[90%] whitespace-pre-wrap rounded-xl rounded-bl-sm border border-border bg-secondary/40 px-3 py-2 text-sm leading-relaxed text-foreground"
                }
              >
                {text || (m.role === "assistant" && busy ? "…" : "")}
              </div>
            </div>
          )
        })}
      </div>

      <form onSubmit={onSubmit} className="border-t border-border p-3">
        <div className="relative flex items-center">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                e.preventDefault()
                send(input)
              }
            }}
            placeholder="Ask about a target, evidence, or experiment…"
            className="h-10 w-full rounded-lg border border-border bg-background pl-3 pr-11 text-sm outline-none ring-primary/40 transition focus:ring-2"
          />
          <Button
            type="submit"
            size="icon"
            disabled={busy || !input.trim()}
            className="absolute right-1 h-8 w-8"
          >
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
