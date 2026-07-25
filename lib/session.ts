export function getSessionId(): string {
  if (typeof window === "undefined") return "server"
  const key = "tgt-session-id"
  let id = window.localStorage.getItem(key)
  if (!id) {
    id = `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    window.localStorage.setItem(key, id)
  }
  return id
}
