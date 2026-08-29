"use client"

import * as React from "react"
import {
  loadTickets,
  saveTickets,
  subscribeTickets,
  type QueueOffice,
  type QueueTicket,
} from "@/lib/queue-store"

export function useQueue(office: QueueOffice) {
  const [tickets, setTickets] = React.useState<QueueTicket[]>([])

  React.useEffect(() => {
    const refresh = () => setTickets(loadTickets().filter((ticket) => ticket.office === office))
    refresh()
    return subscribeTickets(refresh)
  }, [office])

  const updateAll = React.useCallback(
    (updater: (current: QueueTicket[]) => QueueTicket[]) => {
      const next = updater(loadTickets())
      saveTickets(next)
      setTickets(next.filter((ticket) => ticket.office === office))
    },
    [office]
  )

  return { tickets, updateAll }
}
