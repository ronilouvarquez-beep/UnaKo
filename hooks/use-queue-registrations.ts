"use client"

import * as React from "react"

import type { DbQueueRegistration } from "@/lib/db-queue-registrations"

export function useQueueRegistrations(pollMs = 0, enabled = true, windowNumbers?: number[]) {
  const [rows, setRows] = React.useState<DbQueueRegistration[]>([])
  const windowsKey = windowNumbers?.join(",") ?? ""

  const refresh = React.useCallback(async () => {
    if (!enabled) return
    try {
      const params = windowsKey ? `?window_number=${encodeURIComponent(windowsKey)}` : ""
      const response = await fetch(`/api/queue-registrations${params}`)
      const payload = await response.json()
      if (!response.ok) return
      setRows(Array.isArray(payload) ? payload : [])
    } catch {
      // Keep the last successful list if a refresh fails.
    }
  }, [enabled, windowsKey])

  React.useEffect(() => {
    if (!enabled) return
    void refresh()
    if (pollMs <= 0) return
    const intervalId = window.setInterval(() => {
      void refresh()
    }, pollMs)
    return () => window.clearInterval(intervalId)
  }, [enabled, pollMs, refresh])

  return { rows, refresh }
}
