export type QueueStatus = "Waiting" | "Serving" | "Completed"
export type QueueOffice = "registrar" | "teller"

export type QueueTicket = {
  office: QueueOffice
  queueNumber: string
  transaction: string
  window: string
  date: string
  status: QueueStatus
  priority?: boolean
}

const QUEUE_KEY = "unako-queue-tickets"
const QUEUE_EVENT = "unako-queue"

const seedTickets: QueueTicket[] = [
  { office: "registrar", queueNumber: "R-110", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Waiting" },
  { office: "registrar", queueNumber: "R-111", transaction: "Transcript Request", window: "Window 2", date: "08/29/2026", status: "Waiting" },
  { office: "registrar", queueNumber: "R-108", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Serving" },
  { office: "registrar", queueNumber: "R-109", transaction: "Transcript Request", window: "Window 2", date: "08/29/2026", status: "Serving" },
  { office: "registrar", queueNumber: "R-104", transaction: "Certification", window: "Window 3", date: "08/29/2026", status: "Serving" },
  { office: "registrar", queueNumber: "R-112", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Waiting" },
  { office: "registrar", queueNumber: "R-101", transaction: "Enrollment", window: "Window 1", date: "08/28/2026", status: "Completed" },
  { office: "registrar", queueNumber: "R-102", transaction: "Certification", window: "Window 3", date: "08/28/2026", status: "Completed" },
  { office: "teller", queueNumber: "A-101", transaction: "Payment Processing", window: "Teller 1", date: "08/29/2026", status: "Serving" },
  { office: "teller", queueNumber: "A-102", transaction: "Payment Processing", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-103", transaction: "Document Request", window: "Teller 2", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-104", transaction: "Payment Processing", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-105", transaction: "Document Request", window: "Teller 3", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-106", transaction: "Payment Processing", window: "Teller 2", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-107", transaction: "Tuition Payment", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-108", transaction: "Balance Inquiry", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-109", transaction: "Official Receipt", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "A-110", transaction: "Payment Processing", window: "Teller 1", date: "08/29/2026", status: "Waiting" },
  { office: "teller", queueNumber: "P-101", transaction: "Payment Processing", window: "Teller 1", date: "08/29/2026", status: "Waiting", priority: true },
  { office: "teller", queueNumber: "P-102", transaction: "Document Request", window: "Teller 1", date: "08/29/2026", status: "Waiting", priority: true },
]

function notify() {
  window.dispatchEvent(new Event(QUEUE_EVENT))
}

export function loadTickets(): QueueTicket[] {
  if (typeof window === "undefined") return seedTickets
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    if (!raw) {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(seedTickets))
      return seedTickets
    }
    return JSON.parse(raw) as QueueTicket[]
  } catch {
    return seedTickets
  }
}

export function saveTickets(tickets: QueueTicket[]) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(tickets))
  notify()
}

export function subscribeTickets(onChange: () => void) {
  const handler = () => onChange()
  window.addEventListener(QUEUE_EVENT, handler)
  window.addEventListener("storage", handler)
  return () => {
    window.removeEventListener(QUEUE_EVENT, handler)
    window.removeEventListener("storage", handler)
  }
}

export function nextQueueNumbers(office: QueueOffice, tickets: QueueTicket[], count: number) {
  const prefix = office === "registrar" ? "R" : "A"
  const highest = tickets
    .filter((ticket) => ticket.office === office)
    .reduce((max, ticket) => {
      const value = Number(ticket.queueNumber.replace(`${prefix}-`, ""))
      return Number.isNaN(value) ? max : Math.max(max, value)
    }, 100)

  return Array.from({ length: count }, (_, index) => `${prefix}-${String(highest + 1 + index).padStart(3, "0")}`)
}

export function nextQueueNumber(office: QueueOffice, tickets: QueueTicket[]) {
  return nextQueueNumbers(office, tickets, 1)[0]
}

export function windowNumberFromLabel(windowName: string | number | null | undefined) {
  if (typeof windowName === "number" && Number.isInteger(windowName) && windowName > 0) return windowName
  const match = String(windowName ?? "").match(/(\d+)/)
  if (!match) return null
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

export function nextWindowQueueNumber(
  office: QueueOffice,
  tickets: QueueTicket[],
  windowNumber: number
) {
  const letter = office === "registrar" ? "R" : "A"
  const prefix = `${letter}${windowNumber}-`
  const highest = tickets
    .filter((ticket) => ticket.office === office)
    .filter((ticket) => windowNumberFromLabel(ticket.window) === windowNumber)
    .reduce((max, ticket) => {
      const prefixed = ticket.queueNumber.toUpperCase().startsWith(prefix)
        ? Number(ticket.queueNumber.slice(prefix.length))
        : Number(ticket.queueNumber.match(/(\d+)$/)?.[1])
      return Number.isNaN(prefixed) ? max : Math.max(max, prefixed)
    }, 0)

  return `${prefix}${String(highest + 1).padStart(3, "0")}`
}

export function todayLabel() {
  return new Date().toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })
}

export const OFFICE_WINDOWS: Record<QueueOffice, string[]> = {
  registrar: ["Window 1", "Window 2", "Window 3"],
  teller: ["Teller 1", "Teller 2", "Teller 3"],
}

export function resetOfficeTickets(tickets: QueueTicket[], office: QueueOffice) {
  return [...seedTickets.filter((ticket) => ticket.office === office), ...tickets.filter((ticket) => ticket.office !== office)]
}

export type QueueCallEvent = {
  id: string
  office: QueueOffice
  queueNumber: string
  transaction: string
  window: string
  windowNumber: number
  at: number
}

const CALL_KEY = "unako-queue-call"
const CALL_EVENT = "unako-queue-call"

export function publishQueueCall(call: Omit<QueueCallEvent, "id" | "at"> & { id?: string }) {
  if (typeof window === "undefined") return
  const payload: QueueCallEvent = {
    office: call.office,
    queueNumber: call.queueNumber,
    transaction: call.transaction,
    window: call.window,
    windowNumber: call.windowNumber,
    id: call.id ?? `${Date.now()}-${call.queueNumber}`,
    at: Date.now(),
  }
  localStorage.setItem(CALL_KEY, JSON.stringify(payload))
  window.dispatchEvent(new CustomEvent<QueueCallEvent>(CALL_EVENT, { detail: payload }))
}

export function subscribeQueueCalls(onCall: (call: QueueCallEvent) => void) {
  if (typeof window === "undefined") return () => {}

  const onCustom = (event: Event) => {
    const detail = (event as CustomEvent<QueueCallEvent>).detail
    if (detail?.queueNumber) onCall(detail)
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CALL_KEY || !event.newValue) return
    try {
      const parsed = JSON.parse(event.newValue) as QueueCallEvent
      if (parsed?.queueNumber) onCall(parsed)
    } catch {
      // Ignore a malformed call payload.
    }
  }

  window.addEventListener(CALL_EVENT, onCustom)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CALL_EVENT, onCustom)
    window.removeEventListener("storage", onStorage)
  }
}
