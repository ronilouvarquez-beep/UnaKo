"use client"

import * as React from "react"
import { getSession, type Session } from "@/lib/auth"

export function useSession() {
  const [session, setSession] = React.useState<Session | null | undefined>(undefined)

  React.useEffect(() => {
    setSession(getSession())
  }, [])

  return session
}
