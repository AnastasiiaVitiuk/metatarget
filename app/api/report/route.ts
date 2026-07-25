import { createClient } from "@/lib/supabase/server"

export async function POST(req: Request) {
  const body = await req.json()
  const { sessionId, disease, title, content, labData, targets } = body ?? {}

  if (!title || !content) {
    return Response.json({ error: "Missing title or content" }, { status: 400 })
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("reports")
      .insert({
        session_id: sessionId ?? "anonymous",
        disease: disease ?? null,
        title,
        content,
        lab_data: labData ?? [],
        targets: targets ?? [],
      })
      .select("id")
      .single()

    if (error) throw error
    return Response.json({ id: data.id, saved: true })
  } catch (err) {
    console.log("[v0] report save failed:", (err as Error).message)
    // Still succeed for the user; persistence is best-effort in the demo.
    return Response.json({ saved: false, error: (err as Error).message })
  }
}
