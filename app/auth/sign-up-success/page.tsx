import Link from "next/link"
import { MailCheck } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <AuthShell title="Check your inbox" subtitle="One more step to activate your account.">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-sm text-muted-foreground text-pretty">
          We sent you a confirmation link. Click it to verify your email, then sign in to start using MetaTarget.
        </p>
        <Button asChild variant="outline" className="h-11 rounded-full">
          <Link href="/auth/login">Back to sign in</Link>
        </Button>
      </div>
    </AuthShell>
  )
}
