"use client"

const KEY = "tdd_session_id"

export function getSessionId(): string {
  if (typeof window === "undefined") return "server"
  let id = window.localStorage.getItem(KEY)
  if (!id) {
    id = crypto.randomUUID()
    window.localStorage.setItem(KEY, id)
  }
  return id
}
