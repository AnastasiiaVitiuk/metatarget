import type { ReactNode } from "react"
import { Dna } from "lucide-react"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Dna className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">{subtitle}</p>
        </div>
        {children}
      </div>
      <p className="mt-10 max-w-sm text-center text-xs text-muted-foreground">
        MetaTarget — multi-agent drug target discovery. Your analyses and reports are private to your account.
      </p>
    </main>
  )
}
