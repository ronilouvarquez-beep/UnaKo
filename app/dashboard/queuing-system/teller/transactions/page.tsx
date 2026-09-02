"use client"

import * as React from "react"
import { toast } from "sonner"

import { TellerSidebar } from "@/components/teller-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useQueueRegistrations } from "@/hooks/use-queue-registrations"
import { useSession } from "@/hooks/use-session"
import { registrationAsTicket, type DbQueueRegistration } from "@/lib/db-queue-registrations"
import { transactionName, transactionsApiUrl, windowLabel, type DbTransaction } from "@/lib/db-transactions"
import { publishQueueCall, type QueueTicket } from "@/lib/queue-store"
import { ArrowRight01Icon, Clock01Icon, RefreshCwIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

function parseWindowNumber(value: string | number | null | undefined) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value
  const match = String(value ?? "").match(/(\d+)/)
  if (!match) return null
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function windowsFromPlans(plans: DbTransaction[]) {
  return [
    ...new Set(
      plans
        .filter((plan) => {
          const status = plan.status?.trim()
          return status !== "cancelled" && status !== "completed" && status !== "Inactive"
        })
        .map((plan) => parseWindowNumber(plan.window_number))
        .filter((windowNumber): windowNumber is number => windowNumber != null)
    ),
  ].sort((first, second) => first - second)
}

function isPriorityNumber(queueNumber: string) {
  return /^p-?/i.test(queueNumber.trim())
}

type TellerQueueRow = QueueTicket & { id: string }

function registrationRow(row: DbQueueRegistration): TellerQueueRow {
  return {
    id: row.id,
    ...registrationAsTicket(row),
    priority: isPriorityNumber(row.transaction_number),
  }
}

function WaitingTable({
  tickets,
  emptyLabel,
  showNext,
  onCall,
}: {
  tickets: TellerQueueRow[]
  emptyLabel: string
  showNext?: boolean
  onCall: (ticket: TellerQueueRow) => void
}) {
  if (tickets.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyLabel}</p>
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full table-fixed text-sm">
        <thead className="bg-muted/70">
          <tr className="border-b">
            <th className="h-10 px-3 text-left font-medium">Transaction</th>
            <th className="h-10 px-3 text-left font-medium">Number</th>
            <th className="h-10 w-16 px-3 text-left font-medium">Window</th>
            <th className="h-10 w-24 px-3 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket, index) => (
            <tr key={ticket.id} className={`border-b last:border-0 ${showNext && index === 0 ? "bg-orange-500/10" : ""}`}>
              <td className="break-words px-3 py-2">{ticket.transaction}</td>
              <td className="px-3 py-2 font-medium">
                {ticket.queueNumber}
                {showNext && index === 0 ? <span className="ml-2 text-xs text-orange-400">Next</span> : null}
              </td>
              <td className="px-3 py-2 text-muted-foreground">{parseWindowNumber(ticket.window)}</td>
              <td className="px-3 py-2 text-right">
                <Button
                  size="sm"
                  className="bg-orange-500 text-black hover:bg-orange-400"
                  aria-label={`Call ${ticket.queueNumber} next`}
                  onPress={() => onCall(ticket)}
                >
                  Next
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Page() {
  const session = useSession()
  const [plans, setPlans] = React.useState<DbTransaction[]>([])
  const [currentTime, setCurrentTime] = React.useState<Date | null>(null)
  const [lastCalled, setLastCalled] = React.useState("")
  const myWindows = windowsFromPlans(plans)
  const myWindow = myWindows[0] ?? null
  const { rows: registrations, refresh: refreshRegistrations } = useQueueRegistrations(
    4000,
    myWindows.length > 0,
    myWindows
  )

  React.useEffect(() => {
    const updateTime = () => setCurrentTime(new Date())
    const timeoutId = window.setTimeout(updateTime, 0)
    const intervalId = window.setInterval(updateTime, 1000)
    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [])

  React.useEffect(() => {
    if (!session) return
    void fetch(transactionsApiUrl(session))
      .then((response) => response.json())
      .then((payload) => {
        if (Array.isArray(payload)) setPlans(payload)
      })
      .catch(() => setPlans([]))
  }, [session])

  const myRows = registrations
    .filter((row) => {
      const windowNumber = parseWindowNumber(row.window_number)
      return windowNumber != null && myWindows.includes(windowNumber)
    })
    .map(registrationRow)
  const myWaiting = myRows.filter((row) => row.status === "Waiting")
  const priorityLine = myWaiting.filter((ticket) => ticket.priority)
  const waitingNumbers = myWaiting.filter((ticket) => !ticket.priority)
  const currentServingTicket = myRows.find((row) => row.status === "Serving") ?? null
  const currentServing = currentServingTicket?.queueNumber || "—"
  const currentTransaction = currentServingTicket?.transaction || (myWindow ? windowLabel(myWindow) : "Your window")
  const nextTicket = priorityLine[0] ?? waitingNumbers[0]
  const windowSummary =
    myWindows.length === 0 ? null : myWindows.length === 1 ? windowLabel(myWindows[0]) : `Windows ${myWindows.join(", ")}`

  const broadcastCall = (ticket: TellerQueueRow, windowNumber: number, windowName: string) => {
    publishQueueCall({
      office: "teller",
      queueNumber: ticket.queueNumber,
      transaction: ticket.transaction,
      window: windowName,
      windowNumber,
    })
    const plan =
      plans.find(
        (item) =>
          parseWindowNumber(item.window_number) === windowNumber &&
          transactionName(item).trim().toLowerCase() === ticket.transaction.trim().toLowerCase()
      ) ?? plans.find((item) => parseWindowNumber(item.window_number) === windowNumber)
    if (!plan?.id) return
    void fetch("/api/queue-calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transaction_id: plan.id,
        transaction_number: ticket.queueNumber,
        window_number: windowNumber,
        transaction_type: ticket.transaction,
      }),
    })
  }

  const callTicket = async (ticket: TellerQueueRow) => {
    const windowNumber = parseWindowNumber(ticket.window) ?? myWindow
    if (windowNumber == null) return
    const response = await fetch(`/api/queue-registrations/${ticket.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "serving" }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not call this number.")
      return
    }
    await refreshRegistrations()
    setLastCalled(ticket.queueNumber)
    broadcastCall(ticket, windowNumber, windowLabel(windowNumber))
  }

  const callNext = () => {
    if (!nextTicket) return
    void callTicket(nextTicket)
  }

  const repeatCall = () => {
    if (!currentServingTicket || myWindow == null) return
    const windowNumber = parseWindowNumber(currentServingTicket.window) ?? myWindow
    setLastCalled(currentServingTicket.queueNumber)
    broadcastCall(currentServingTicket, windowNumber, windowLabel(windowNumber))
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <TellerSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Transactions" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Transactions</h1>
              <p className="mt-1 text-base text-muted-foreground">
                Call and manage the waiting queue{windowSummary ? ` for ${windowSummary}` : " for your transactions"}.
              </p>
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <time dateTime={currentTime?.toISOString()} className="text-sm text-muted-foreground">
                {currentTime ? currentTime.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "Loading date"}
              </time>
              <div className="flex items-center gap-2 text-lg font-medium text-foreground sm:text-xl">
                <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} className="size-5 sm:size-6" />
                <time dateTime={currentTime?.toISOString()}>
                  {currentTime ? currentTime.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" }) : "Loading time"}
                </time>
              </div>
            </div>
          </div>
          <Separator />
          <div className="grid min-h-0 flex-1 gap-6 overflow-hidden lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
            <Card className="flex min-h-[360px] min-w-0 flex-col">
              <CardHeader>
                <CardTitle>Now Serving</CardTitle>
                <CardDescription>
                  Current number being served{windowSummary ? ` at ${windowSummary}` : ""}.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col items-center justify-center gap-8">
                <div className="text-center">
                  <p className="text-sm font-medium text-muted-foreground">{currentTransaction}</p>
                  <div className="mt-2 text-7xl font-semibold tracking-tight text-orange-400 sm:text-8xl">{currentServing}</div>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button size="lg" onPress={callNext} isDisabled={!nextTicket} className="bg-orange-500 text-black hover:bg-orange-400">
                    <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />Call Next Number
                  </Button>
                  <Button size="lg" variant="outline" onPress={repeatCall} isDisabled={!currentServingTicket}>
                    <HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} />Repeat Call
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">Last called: <span className="font-medium text-foreground">{lastCalled || "None"}</span></p>
              </CardContent>
            </Card>
            <Card className="min-h-0 min-w-0 overflow-hidden">
              <CardHeader>
                <CardTitle>Waiting Numbers</CardTitle>
                <CardDescription>
                  {windowSummary == null
                    ? "Create a transaction in Queue Management so this console can load your window."
                    : `${waitingNumbers.length} waiting at ${windowSummary}`}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid content-start gap-2 overflow-y-auto">
                <WaitingTable
                  tickets={waitingNumbers}
                  showNext={priorityLine.length === 0}
                  onCall={(ticket) => void callTicket(ticket)}
                  emptyLabel={
                    windowSummary == null
                      ? "Create a transaction in Queue Management so this console can load your window."
                      : `No waiting numbers for ${windowSummary}.`
                  }
                />
                <Separator className="my-3" />
                <div className="grid gap-2">
                  <div>
                    <h2 className="text-base font-semibold">Priority Line</h2>
                    <p className="text-sm text-muted-foreground">
                      {windowSummary == null
                        ? "Create a transaction in Queue Management so this console can load your window."
                        : `${priorityLine.length} priority at ${windowSummary}`}
                    </p>
                  </div>
                  <WaitingTable
                    tickets={priorityLine}
                    showNext={priorityLine.length > 0}
                    onCall={(ticket) => void callTicket(ticket)}
                    emptyLabel={
                      windowSummary == null
                        ? "Create a transaction in Queue Management so this console can load your window."
                        : `No priority numbers for ${windowSummary}.`
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
