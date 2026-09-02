import { windowLabel } from "@/lib/db-transactions"
import { todayLabel, type QueueStatus, type QueueTicket } from "@/lib/queue-store"

export type DbQueueRegistration = {
  id: string
  transaction_number: string
  transaction_type: string
  window_number: number | null
  registration_date?: string | null
  status: string | null
  registered_at?: string | null
  called_at?: string | null
  completed_at?: string | null
  created_at?: string
  updated_at?: string
}

export function registrationStatus(status: string | null | undefined): QueueStatus {
  const value = status?.trim().toLowerCase()
  if (value === "serving") return "Serving"
  if (value === "completed" || value === "cancelled") return "Completed"
  return "Waiting"
}

export function nextRegistrationNumber(rows: DbQueueRegistration[], windowNumber: number) {
  return nextNumberForPrefix(rows, windowNumber, `R${windowNumber}-`)
}

export function nextPriorityRegistrationNumber(rows: DbQueueRegistration[], windowNumber: number) {
  return nextNumberForPrefix(rows, windowNumber, `P${windowNumber}-`)
}

function nextNumberForPrefix(rows: DbQueueRegistration[], windowNumber: number, prefix: string) {
  const highest = rows
    .filter((row) => Number(row.window_number) === windowNumber)
    .reduce((max, row) => {
      const number = row.transaction_number ?? ""
      if (!number.toUpperCase().startsWith(prefix)) return max
      const parsed = Number(number.slice(prefix.length))
      return Number.isNaN(parsed) ? max : Math.max(max, parsed)
    }, 0)

  return `${prefix}${String(highest + 1).padStart(3, "0")}`
}

export function registrationAsTicket(row: DbQueueRegistration): QueueTicket {
  const dateValue = row.registration_date || row.registered_at || row.created_at
  const created = dateValue ? new Date(dateValue) : null
  return {
    office: "registrar",
    queueNumber: row.transaction_number,
    transaction: row.transaction_type?.trim() || "Transaction",
    window: windowLabel(row.window_number),
    date:
      created && !Number.isNaN(created.getTime())
        ? created.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })
        : todayLabel(),
    status: registrationStatus(row.status),
  }
}
