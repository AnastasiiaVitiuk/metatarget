import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get("sessionId")
  if (!sessionId) {
    return NextResponse.json({ analyses: [], reports: [] })
  }

  try {
    const supabase = await createClient()

    const [analysesRes, reportsRes] = await Promise.all([
      supabase
        .from("analyses")
        .select("id, query, disease, created_at, result")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("reports")
        .select("id, title, disease, created_at")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8),
    ])

    const analyses = (analysesRes.data ?? []).map((a) => {
      const result = (a.result ?? {}) as { targets?: unknown[] }
      return {
        id: a.id,
        query: a.query,
        disease: a.disease,
        createdAt: a.created_at,
        targetCount: Array.isArray(result.targets) ? result.targets.length : 0,
      }
    })

    const reports = (reportsRes.data ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      disease: r.disease,
      createdAt: r.created_at,
    }))

    return NextResponse.json({ analyses, reports })
  } catch {
    return NextResponse.json({ analyses: [], reports: [] })
  }
}
