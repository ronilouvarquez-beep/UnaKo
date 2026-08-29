"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/hooks/use-session"
import { ROLE_HOME, type LoginRole } from "@/lib/auth"
import { Spinner } from "@/components/ui/spinner"

export function RoleGate({
  allow,
  children,
}: {
  allow: LoginRole[]
  children: React.ReactNode
}) {
  const router = useRouter()
  const session = useSession()

  const allowKey = allow.join(",")

  React.useEffect(() => {
    if (session === undefined) return
    if (!session) {
      router.replace("/login")
      return
    }
    if (!allow.includes(session.role)) {
      router.replace(ROLE_HOME[session.role])
    }
  }, [allow, allowKey, router, session])

  if (session === undefined || !session || !allow.includes(session.role)) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  return children
}
