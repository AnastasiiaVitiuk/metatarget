"use client"

import { useMemo, useState } from "react"
import type { GraphEdge, GraphNode, PathwayGraph } from "@/lib/types"
import { cn } from "@/lib/utils"

const NODE_STYLE: Record<
  GraphNode["type"],
  { fill: string; stroke: string; text: string }
> = {
  target: { fill: "var(--primary)", stroke: "var(--primary)", text: "var(--primary-foreground)" },
  metabolite: { fill: "var(--card)", stroke: "var(--border)", text: "var(--foreground)" },
  enzyme: { fill: "var(--secondary)", stroke: "var(--border)", text: "var(--foreground)" },
  regulator: { fill: "var(--secondary)", stroke: "var(--border)", text: "var(--foreground)" },
  compensatory: { fill: "var(--accent)", stroke: "var(--accent)", text: "var(--accent-foreground)" },
}

const EDGE_COLOR: Record<GraphEdge["type"], string> = {
  activates: "var(--primary)",
  inhibits: "var(--destructive)",
  converts: "var(--muted-foreground)",
  compensates: "var(--accent)",
}

function nodeSize(node: GraphNode) {
  return node.type === "target" || node.type === "compensatory"
    ? { w: 88, h: 40 }
    : { w: 104, h: 34 }
}

export function PathwayGraphView({
  graph,
  highlightGene,
}: {
  graph: PathwayGraph
  highlightGene?: string
}) {
  const [hover, setHover] = useState<string | null>(null)
  const nodeMap = useMemo(() => {
    const m = new Map<string, GraphNode>()
    graph.nodes.forEach((n) => m.set(n.id, n))
    return m
  }, [graph])

  const viewW = 520
  const viewH = 540

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/60 p-4">
      <div>
        <h2 className="text-sm font-semibold text-balance">{graph.title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground text-pretty">
          {graph.description}
        </p>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${viewW} ${viewH}`}
          className="h-auto w-full min-w-[420px]"
          role="img"
          aria-label={`Pathway diagram: ${graph.title}`}
        >
          <defs>
            {Object.entries(EDGE_COLOR).map(([type, color]) => (
              <marker
                key={type}
                id={`arrow-${type}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
              </marker>
            ))}
          </defs>

          {/* Edges */}
          {graph.edges.map((edge, i) => {
            const from = nodeMap.get(edge.from)
            const to = nodeMap.get(edge.to)
            if (!from || !to) return null
            const color = EDGE_COLOR[edge.type]
            const dim = hover && hover !== edge.from && hover !== edge.to
            const midX = (from.x + to.x) / 2
            const midY = (from.y + to.y) / 2
            return (
              <g key={i} opacity={dim ? 0.2 : 1} className="transition-opacity">
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={color}
                  strokeWidth={edge.type === "inhibits" ? 2 : 1.5}
                  strokeDasharray={edge.type === "compensates" ? "5 4" : undefined}
                  markerEnd={
                    edge.type === "inhibits" ? undefined : `url(#arrow-${edge.type})`
                  }
                  className={edge.animated ? "animate-dash-flow" : undefined}
                />
                {edge.type === "inhibits" && (
                  <line
                    x1={to.x - (to.x - from.x) * 0.12 - (to.y - from.y) * 0.05}
                    y1={to.y - (to.y - from.y) * 0.12 + (to.x - from.x) * 0.05}
                    x2={to.x - (to.x - from.x) * 0.12 + (to.y - from.y) * 0.05}
                    y2={to.y - (to.y - from.y) * 0.12 - (to.x - from.x) * 0.05}
                    stroke={color}
                    strokeWidth={2.5}
                  />
                )}
                {edge.label && (
                  <text
                    x={midX}
                    y={midY - 4}
                    textAnchor="middle"
                    className="fill-muted-foreground"
                    style={{ fontSize: 8 }}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            )
          })}

          {/* Nodes */}
          {graph.nodes.map((node) => {
            const { w, h } = nodeSize(node)
            const style = NODE_STYLE[node.type]
            const isFocus =
              highlightGene && node.label.toUpperCase().includes(highlightGene.toUpperCase())
            const isInhibited = node.status === "inhibited"
            const isUp = node.status === "upregulated"
            const dim = hover && hover !== node.id
            return (
              <g
                key={node.id}
                transform={`translate(${node.x - w / 2}, ${node.y - h / 2})`}
                opacity={dim ? 0.35 : 1}
                onMouseEnter={() => setHover(node.id)}
                onMouseLeave={() => setHover(null)}
                className={cn(
                  "cursor-pointer transition-opacity",
                  node.highlight && node.type !== "metabolite" ? "animate-node-glow" : "",
                )}
                style={
                  {
                    "--glow-color": isInhibited
                      ? "var(--destructive)"
                      : node.type === "compensatory"
                        ? "var(--accent)"
                        : "var(--primary)",
                  } as React.CSSProperties
                }
              >
                <rect
                  width={w}
                  height={h}
                  rx={node.type === "metabolite" ? 6 : 10}
                  fill={style.fill}
                  stroke={isInhibited ? "var(--destructive)" : isFocus ? "var(--primary)" : style.stroke}
                  strokeWidth={isFocus || isInhibited ? 2.5 : 1.25}
                />
                <text
                  x={w / 2}
                  y={h / 2 + 3}
                  textAnchor="middle"
                  fill={style.text}
                  style={{ fontSize: 10, fontWeight: 600 }}
                >
                  {node.label.length > 16 ? node.label.slice(0, 15) + "…" : node.label}
                </text>
                {isInhibited && (
                  <circle cx={w - 4} cy={4} r={5} fill="var(--destructive)" stroke="var(--card)" />
                )}
                {isUp && (
                  <circle cx={w - 4} cy={4} r={5} fill="var(--accent)" stroke="var(--card)" />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
        <LegendDot color="var(--primary)" label="Target / activation" />
        <LegendDot color="var(--destructive)" label="Inhibited" />
        <LegendDot color="var(--accent)" label="Compensatory / upregulated" />
        <LegendDot color="var(--muted-foreground)" label="Metabolic conversion" />
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
