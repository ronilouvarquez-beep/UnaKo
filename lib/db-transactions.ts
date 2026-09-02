export type DbTransaction = {
  id: string
  user_id?: string | null
  transaction_number?: string | null
  name?: string | null
  window_number: number | null
  transaction_date?: string | null
  transaction_day?: string | null
  slots?: number | null
  used_today: number | null
  remaining_today?: number | null
  status: string | null
  created_at?: string
  updated_at?: string
}

export function transactionsApiUrl(session: { id?: string; email?: string } | null | undefined) {
  const params = new URLSearchParams()
  if (session?.id) params.set("user_id", session.id)
  if (session?.email) params.set("email", session.email)
  const query = params.toString()
  return query ? `/api/transactions?${query}` : "/api/transactions"
}

export function windowLabel(windowNumber: number | string | null | undefined) {
  return `Window ${windowNumber ?? ""}`.trim()
}

export function transactionName(row: Pick<DbTransaction, "transaction_number" | "name">) {
  return row.transaction_number?.trim() || row.name?.trim() || "Transaction"
}

export function transactionSlots(
  row: Pick<DbTransaction, "slots" | "used_today" | "remaining_today">
) {
  const explicit = Number(row.slots ?? 0)
  if (explicit > 0) return explicit
  return Number(row.used_today ?? 0) + Number(row.remaining_today ?? 0)
}
