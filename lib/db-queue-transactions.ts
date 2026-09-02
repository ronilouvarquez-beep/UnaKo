export type DbQueueTransaction = {
  id: string
  transaction_number: string
  transaction_type: string
  window_number: number
  transaction_date?: string | null
  status: string | null
  created_at?: string
  updated_at?: string
}

export function queueTransactionName(row: Pick<DbQueueTransaction, "transaction_type" | "transaction_number">) {
  return row.transaction_type?.trim() || row.transaction_number?.trim() || "Transaction"
}

export function adminQueueOptions(rows: DbQueueTransaction[]) {
  return rows
    .filter((row) => {
      const status = row.status?.trim().toLowerCase()
      return status !== "cancelled" && status !== "completed" && status !== "inactive"
    })
    .map((row) => ({
      id: row.id,
      transaction: queueTransactionName(row),
      windowNumber: Number(row.window_number),
    }))
    .filter((row) => row.transaction && Number.isInteger(row.windowNumber) && row.windowNumber > 0)
}

export function adminWindowOptions(rows: DbQueueTransaction[]) {
  return [...new Set(adminQueueOptions(rows).map((row) => row.windowNumber))].sort((first, second) => first - second)
}

export function adminQueueOptionsForWindow(rows: DbQueueTransaction[], windowNumber: number | null) {
  if (windowNumber == null) return []
  return adminQueueOptions(rows).filter((row) => row.windowNumber === windowNumber)
}

export function uniqueTransactionNames(options: Array<{ transaction: string }>) {
  const seen = new Set<string>()
  const names: string[] = []
  for (const option of options) {
    const name = option.transaction.trim()
    const key = name.toLowerCase()
    if (!name || seen.has(key)) continue
    seen.add(key)
    names.push(name)
  }
  return names
}

export function windowsForTransactionName(rows: DbQueueTransaction[], transactionName: string) {
  const name = transactionName.trim().toLowerCase()
  if (!name) return []
  return [
    ...new Set(
      adminQueueOptions(rows)
        .filter((row) => row.transaction.toLowerCase() === name)
        .map((row) => row.windowNumber)
    ),
  ].sort((first, second) => first - second)
}
