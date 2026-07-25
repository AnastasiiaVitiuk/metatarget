import { runPipeline } from "@/lib/pipeline"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 60

export async function POST(req: Request) {
  const { query, sessionId } = await req.json()

  if (!query || typeof query !== "string") {
    return Response.json({ error: "A query string is required." }, { status: 400 })
  }

  const result = await runPipeline(query)

  // Persist the analysis (best-effort; never block the response on storage).
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      // Not signed in — return the analysis without persisting.
      return Response.json(result)
    }

    const { data, error } = await supabase
      .from("analyses")
      .insert({
        user_id: user.id,
        session_id: sessionId ?? user.id,
        query,
        disease: result.disease,
        status: "complete",
        result,
      })
      .select("id, created_at")
      .single()

    if (!error && data) {
      result.id = data.id
      result.createdAt = data.created_at
    } else if (error) {
      console.log("[v0] analysis persistence error:", error.message)
    }
  } catch (err) {
    console.log("[v0] supabase unavailable:", (err as Error).message)
  }

  return Response.json(result)
}
