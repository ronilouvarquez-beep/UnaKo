"use client"

import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Separator } from "@/components/ui/separator"
import { announceNumber } from "@/lib/announce"
import { useQueue } from "@/hooks/use-queue"
import { useQueueRegistrations } from "@/hooks/use-queue-registrations"
import { registrationAsTicket } from "@/lib/db-queue-registrations"
import type { DbQueueCall } from "@/lib/db-queue-calls"
import { windowLabel } from "@/lib/db-transactions"
import {
  OFFICE_WINDOWS,
  subscribeQueueCalls,
  windowNumberFromLabel,
  type QueueCallEvent,
  type QueueOffice,
  type QueueTicket,
} from "@/lib/queue-store"
import { Clock01Icon, FullScreenIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const waitingLimit = 10

const slides = [
  {
    title: "Christ the King College de Maranding, Inc.",
    description: "Living Christ Values; Achieving Excellence",
    image: "/ckcm.jpg",
  },
  {
    title: "Enrollment is Ongoing",
    description: "First Semester, Academic Year 2026–2027. Proceed to Window 1 when your number is called.",
  },
  {
    title: "Office Hours",
    description: "Monday to Friday, 8:00 AM – 5:00 PM. Please have your requirements ready before you are called.",
  },
  {
    title: "Reminders",
    description: "Bring a valid ID and complete documents. Listen for your number and proceed to the assigned window.",
  },
]

export function RegistrarViewScreen({
  title,
  description,
  office = "registrar",
}: {
  title: string
  description: string
  office?: QueueOffice
}) {
  const { tickets: localTickets } = useQueue(office)
  const { tickets: tellerTickets } = useQueue("teller")
  const { rows: dbRegistrations } = useQueueRegistrations(
    office === "registrar" ? 4000 : 0,
    office === "registrar"
  )
  const [liveCalls, setLiveCalls] = React.useState<QueueCallEvent[]>([])
  const tickets =
    office === "registrar"
      ? [...dbRegistrations]
          .sort((first, second) =>
            String(first.registered_at ?? first.created_at ?? "").localeCompare(
              String(second.registered_at ?? second.created_at ?? "")
            )
          )
          .map(registrationAsTicket)
      : localTickets
  const windows = OFFICE_WINDOWS[office]
  const latestCallByWindow = new Map<number, QueueCallEvent>()
  for (const call of liveCalls) {
    if (!latestCallByWindow.has(call.windowNumber)) latestCallByWindow.set(call.windowNumber, call)
  }
  const tellerServingByWindow = new Map<number, QueueTicket>()
  if (office === "registrar") {
    for (const ticket of tellerTickets) {
      if (ticket.status !== "Serving") continue
      const windowNumber = windowNumberFromLabel(ticket.window)
      if (windowNumber) tellerServingByWindow.set(windowNumber, ticket)
    }
  }
  const nowServing = windows.map((windowName) => {
    const windowNumber = windowNumberFromLabel(windowName)
    const liveCall = windowNumber ? latestCallByWindow.get(windowNumber) : undefined
    const tellerServing = windowNumber ? tellerServingByWindow.get(windowNumber) : undefined
    const serving = tickets.find((ticket) => ticket.window === windowName && ticket.status === "Serving")
    return {
      window: windowName,
      transaction: liveCall?.transaction ?? tellerServing?.transaction ?? serving?.transaction ?? "Idle",
      number: liveCall?.queueNumber ?? tellerServing?.queueNumber ?? serving?.queueNumber ?? "—",
      callKey: liveCall ? `${liveCall.id}:${liveCall.at}` : tellerServing?.queueNumber ?? serving?.queueNumber ?? "",
    }
  })
  const waitingNumbers = tickets.filter((ticket) => ticket.status === "Waiting")
  const visibleWaitingNumbers = waitingNumbers.slice(0, waitingLimit)
  const remainingWaiting = waitingNumbers.length - visibleWaitingNumbers.length
  const displayRef = React.useRef<HTMLElement>(null)
  const [currentTime, setCurrentTime] = React.useState<Date | null>(null)
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>()
  const [isFullView, setIsFullView] = React.useState(false)
  const [blinkingWindows, setBlinkingWindows] = React.useState<Record<number, number>>({})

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
    const onFullScreenChange = () => {
      setIsFullView(document.fullscreenElement === displayRef.current)
    }
    document.addEventListener("fullscreenchange", onFullScreenChange)
    return () => document.removeEventListener("fullscreenchange", onFullScreenChange)
  }, [])

  React.useEffect(() => {
    if (!carouselApi) return
    const intervalId = window.setInterval(() => carouselApi.scrollNext(), 5000)
    return () => window.clearInterval(intervalId)
  }, [carouselApi])

  React.useEffect(() => {
    if (office !== "registrar") return

    const spokenKeys = new Set<string>()
    let primed = false
    const callKeyOf = (call: QueueCallEvent) =>
      `${call.windowNumber}:${call.queueNumber}:${Math.round(call.at / 2000)}`

    const blinkTimers: Record<number, number> = {}
    const startBlink = (windowNumber: number) => {
      setBlinkingWindows((current) => ({ ...current, [windowNumber]: Date.now() }))
      if (blinkTimers[windowNumber]) window.clearTimeout(blinkTimers[windowNumber])
      blinkTimers[windowNumber] = window.setTimeout(() => {
        setBlinkingWindows((current) => {
          const next = { ...current }
          delete next[windowNumber]
          return next
        })
      }, 8000)
    }

    const rememberCall = (call: QueueCallEvent) => {
      startBlink(call.windowNumber)
      setLiveCalls((current) => {
        const withoutDup = current.filter(
          (item) =>
            !(
              item.queueNumber === call.queueNumber &&
              item.windowNumber === call.windowNumber &&
              Math.abs(item.at - call.at) < 8000
            )
        )
        return [call, ...withoutDup].slice(0, 30)
      })
    }

    const speakCall = (call: QueueCallEvent) => {
      const key = callKeyOf(call)
      if (spokenKeys.has(key)) return
      spokenKeys.add(key)
      startBlink(call.windowNumber)
      window.setTimeout(() => {
        announceNumber(call.queueNumber, call.transaction, call.window)
      }, 400)
    }

    const unsubscribe = subscribeQueueCalls((call) => {
      if (call.office !== "teller") return
      rememberCall(call)
      speakCall(call)
    })

    const toCallEvent = (call: DbQueueCall): QueueCallEvent | null => {
      const windowNumber = Number(call.window_number)
      if (!Number.isInteger(windowNumber) || windowNumber < 1 || !call.transaction_number) return null
      return {
        id: String(call.id),
        office: "teller",
        queueNumber: call.transaction_number,
        transaction: call.transaction_type?.trim() || call.transaction_number,
        window: windowLabel(windowNumber),
        windowNumber,
        at: call.called_at ? new Date(call.called_at).getTime() : Date.now(),
      }
    }

    const refreshCalls = async () => {
      try {
        const response = await fetch("/api/queue-calls")
        const payload = await response.json()
        if (!response.ok || !Array.isArray(payload)) return
        const next = payload
          .map((row: DbQueueCall) => toCallEvent(row))
          .filter((row: QueueCallEvent | null): row is QueueCallEvent => row != null)
        if (!primed) {
          primed = true
          for (const call of next) spokenKeys.add(callKeyOf(call))
          setLiveCalls(next.slice(0, 30))
          return
        }
        setLiveCalls(next.slice(0, 30))
        if (next[0]) speakCall(next[0])
      } catch {
        // Keep the last call list if a refresh fails.
      }
    }

    void refreshCalls()
    const intervalId = window.setInterval(() => {
      void refreshCalls()
    }, 2000)
    return () => {
      unsubscribe()
      window.clearInterval(intervalId)
      Object.values(blinkTimers).forEach((timeoutId) => window.clearTimeout(timeoutId))
    }
  }, [office])

  const toggleFullView = () => {
    if (!displayRef.current) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    void displayRef.current.requestFullscreen()
  }

  return (
    <main
      ref={displayRef}
      className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background p-4 text-foreground sm:p-6 ${isFullView ? "h-screen gap-3 p-4" : "gap-6"}`}
    >
      <div
        className={
          isFullView
            ? "flex items-center justify-between gap-3"
            : "flex flex-col justify-between gap-4 sm:flex-row sm:items-start"
        }
      >
        {isFullView ? (
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
              <img
                src="/ckcm.jpg"
                alt="Christ the King College de Maranding, Inc."
                className="size-9 object-cover"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xl font-semibold tracking-tight">
                Christ the King College de Maranding, Inc.
              </p>
              <p className="text-sm text-muted-foreground">Queuing System</p>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1 text-base text-muted-foreground">{description}</p>
          </div>
        )}
        <div className={`flex shrink-0 ${isFullView ? "items-center" : "flex-col items-start gap-2 sm:items-end"}`}>
          {isFullView ? null : (
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Full view"
              onPress={toggleFullView}
            >
              <HugeiconsIcon icon={FullScreenIcon} strokeWidth={2} />
            </Button>
          )}
          <div className={`flex ${isFullView ? "flex-col items-end leading-tight" : "flex-col items-start gap-1 sm:items-end"}`}>
            <time dateTime={currentTime?.toISOString()} className="text-sm text-muted-foreground">
              {currentTime
                ? currentTime.toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Loading date"}
            </time>
            <div className="flex items-center gap-2 text-lg font-medium text-foreground sm:text-xl">
              <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} className="size-5 sm:size-6" />
              <time dateTime={currentTime?.toISOString()}>
                {currentTime
                  ? currentTime.toLocaleTimeString(undefined, {
                      hour: "numeric",
                      minute: "2-digit",
                      second: "2-digit",
                    })
                  : "Loading time"}
              </time>
            </div>
          </div>
        </div>
      </div>
      <Separator />
      <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.7fr)]">
        <div className="flex min-h-0 min-w-0 flex-col gap-6">
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Now Serving</CardTitle>
              <CardDescription>Current number being served at each window.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex min-w-0 flex-col divide-y overflow-hidden rounded-lg border sm:flex-row sm:divide-x sm:divide-y-0">
                {nowServing.map((window) => (
                  <div
                    key={window.window}
                    className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 px-5 py-6 text-center"
                  >
                    <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{window.window}</p>
                    <p className="text-sm text-muted-foreground">{window.transaction}</p>
                    <div
                      className={`mt-1 text-5xl font-semibold tracking-tight sm:text-6xl ${
                        window.number !== "—" && blinkingWindows[windowNumberFromLabel(window.window) ?? 0]
                          ? "animate-blink text-orange-400"
                          : window.number !== "—"
                            ? "text-orange-400"
                            : "text-muted-foreground"
                      }`}
                    >
                      {window.number}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="flex min-h-0 min-w-0 flex-1 flex-col">
            <CardHeader>
              <CardTitle>Waiting</CardTitle>
              <CardDescription>
                Showing {visibleWaitingNumbers.length} of {waitingNumbers.length} in line
              </CardDescription>
            </CardHeader>
            <CardContent className="min-h-0 flex-1 overflow-auto">
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full table-fixed text-sm">
                  <thead className="bg-muted/70">
                    <tr className="border-b">
                      <th className="h-10 px-3 text-left font-medium">Transaction</th>
                      <th className="h-10 px-3 text-left font-medium">Number</th>
                      <th className="h-10 px-3 text-left font-medium">Window</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleWaitingNumbers.length > 0 ? (
                      visibleWaitingNumbers.map((ticket) => (
                      <tr key={ticket.queueNumber} className="border-b last:border-0">
                        <td className="break-words px-3 py-3">{ticket.transaction}</td>
                        <td className="px-3 py-3 font-medium">{ticket.queueNumber}</td>
                        <td className="break-words px-3 py-3 text-muted-foreground">{ticket.window}</td>
                      </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-3 py-8 text-center text-muted-foreground">
                          No waiting numbers
                        </td>
                      </tr>
                    )}
                    {remainingWaiting > 0 ? (
                      <tr>
                        <td colSpan={3} className="px-3 py-3 text-center text-muted-foreground">
                          +{remainingWaiting} more waiting
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="flex min-h-[360px] min-w-0 flex-col">
          <CardHeader>
            <CardTitle>Presentation</CardTitle>
            <CardDescription>
              {office === "teller" ? "Cashier window announcements" : "Registrar office announcements"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-0 flex-1 flex-col">
            <Carousel
              className="flex min-h-0 flex-1 flex-col"
              opts={{ loop: true, align: "start" }}
              setApi={setCarouselApi}
            >
              <CarouselContent className="ml-0 h-full">
                {slides.map((slide) => (
                  <CarouselItem key={slide.title} className="pl-0">
                    <div className="relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-lg border bg-muted/40 lg:min-h-full">
                      {slide.image ? (
                        <img
                          src={slide.image}
                          alt={slide.title}
                          className="h-48 w-full object-cover lg:h-56"
                        />
                      ) : (
                        <div className="flex h-48 items-center justify-center bg-orange-500/15 lg:h-56">
                          <img src="/ckcm.jpg" alt="" className="size-20 rounded-lg object-cover" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col justify-end gap-2 p-5">
                        <p className="text-lg font-semibold leading-tight">{slide.title}</p>
                        <p className="text-sm text-muted-foreground">{slide.description}</p>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-3" />
              <CarouselNext className="right-3" />
            </Carousel>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
