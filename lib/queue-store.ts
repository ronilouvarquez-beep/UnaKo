export type QueueStatus = "Waiting" | "Serving" | "Completed"
export type QueueOffice = "registrar" | "teller"

export type QueueTicket = {
  office: QueueOffice
  queueNumber: string
  transaction: string
  window: string
  date: string
  status: QueueStatus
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

export function nextQueueNumber(office: QueueOffice, tickets: QueueTicket[]) {
  const prefix = office === "registrar" ? "R" : "A"
  const highest = tickets
    .filter((ticket) => ticket.office === office)
    .reduce((max, ticket) => {
      const value = Number(ticket.queueNumber.replace(`${prefix}-`, ""))
      return Number.isNaN(value) ? max : Math.max(max, value)
    }, 100)
  return `${prefix}-${String(highest + 1).padStart(3, "0")}`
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
