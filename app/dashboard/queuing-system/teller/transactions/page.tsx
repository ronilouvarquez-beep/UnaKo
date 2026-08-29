"use client"

import * as React from "react"

import { TellerSidebar } from "@/components/teller-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon, RefreshCwIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const initialWaitingNumbers = [
  { transaction: "Payment Processing", number: "A-102", teller: "Teller 1" },
  { transaction: "Document Request", number: "A-103", teller: "Teller 2" },
  { transaction: "Payment Processing", number: "A-104", teller: "Teller 1" },
  { transaction: "Document Request", number: "A-105", teller: "Teller 3" },
  { transaction: "Payment Processing", number: "A-106", teller: "Teller 2" },
]
const announcementSound = "/sounds/Announcement%20sound%20effect%20-%20Sound%20Effects.mp3"

export default function Page() {
  const [waitingNumbers, setWaitingNumbers] = React.useState(initialWaitingNumbers)
  const [currentTransaction, setCurrentTransaction] = React.useState("Payment Processing")
  const [currentServing, setCurrentServing] = React.useState("A-101")
  const [lastCalled, setLastCalled] = React.useState("A-101")
  const [currentTime, setCurrentTime] = React.useState<Date | null>(null)

  React.useEffect(() => {
    const updateTime = () => setCurrentTime(new Date())
    const timeoutId = window.setTimeout(updateTime, 0)
    const intervalId = window.setInterval(updateTime, 1000)
    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [])

  const announceNumber = (number: string, transaction: string) => {
    if (typeof window === "undefined") return
    const speakNumber = () => {
      if (!window.speechSynthesis) return
      const announcement = new SpeechSynthesisUtterance(`Now serving ${number.replace("-", " ")} for ${transaction}`)
      const femaleVoice = window.speechSynthesis.getVoices().find((voice) =>
        /female|samantha|karen|victoria|zira|hazel|susan/i.test(voice.name)
      )
      if (femaleVoice) announcement.voice = femaleVoice
      announcement.rate = 0.9
      announcement.pitch = 1
      window.speechSynthesis.speak(announcement)
    }

    window.speechSynthesis?.cancel()
    const sound = new Audio(announcementSound)
    sound.addEventListener("ended", speakNumber, { once: true })
    sound.addEventListener("error", speakNumber, { once: true })
    sound.play().catch(speakNumber)
  }

  const callNext = () => {
    const [nextTicket, ...remainingNumbers] = waitingNumbers
    if (!nextTicket) return
    setCurrentTransaction(nextTicket.transaction)
    setCurrentServing(nextTicket.number)
    setLastCalled(nextTicket.number)
    setWaitingNumbers(remainingNumbers)
    announceNumber(nextTicket.number, nextTicket.transaction)
  }

  const repeatCall = () => {
    setLastCalled(currentServing)
    announceNumber(currentServing, currentTransaction)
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
              <p className="mt-1 text-base text-muted-foreground">Call and manage the waiting queue.</p>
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
          <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
            <Card className="flex min-h-[360px] min-w-0 flex-col">
              <CardHeader>
                <CardTitle>Now Serving</CardTitle>
                <CardDescription>Current number being served at this counter.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col items-center justify-center gap-8">
                <div className="text-center">
                  <p className="text-sm font-medium text-muted-foreground">{currentTransaction}</p>
                  <div className="mt-2 text-7xl font-semibold tracking-tight text-orange-400 sm:text-8xl">{currentServing}</div>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button size="lg" onPress={callNext} isDisabled={waitingNumbers.length === 0} className="bg-orange-500 text-black hover:bg-orange-400">
                    <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />Call Next Number
                  </Button>
                  <Button size="lg" variant="outline" onPress={repeatCall}>
                    <HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} />Repeat Call
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">Last called: <span className="font-medium text-foreground">{lastCalled}</span></p>
              </CardContent>
            </Card>
            <Card className="min-h-[360px] min-w-0">
              <CardHeader>
                <CardTitle>Waiting Numbers</CardTitle>
                <CardDescription>{waitingNumbers.length} numbers waiting</CardDescription>
              </CardHeader>
              <CardContent className="grid content-start gap-2">
                {waitingNumbers.length > 0 ? (
                  <div className="overflow-hidden rounded-lg border">
                    <table className="w-full table-fixed text-sm">
                      <thead className="bg-muted/70">
                        <tr className="border-b">
                          <th className="h-10 px-3 text-left font-medium">Transaction</th>
                          <th className="h-10 px-3 text-left font-medium">Number</th>
                          <th className="h-10 px-3 text-left font-medium">Teller</th>
                        </tr>
                      </thead>
                      <tbody>
                        {waitingNumbers.map((ticket, index) => (
                          <tr key={ticket.number} className={`border-b last:border-0 ${index === 0 ? "bg-orange-500/10" : ""}`}>
                            <td className="break-words px-3 py-3">{ticket.transaction}</td>
                            <td className="px-3 py-3 font-medium">{ticket.number}{index === 0 ? <span className="ml-2 text-xs text-orange-400">Next</span> : null}</td>
                            <td className="break-words px-3 py-3 text-muted-foreground">{ticket.teller}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="py-8 text-center text-sm text-muted-foreground">No waiting numbers</p>}
                <Button variant="ghost" className="mt-2" onPress={() => setWaitingNumbers(initialWaitingNumbers)}>
                  <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />Reset Queue
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
