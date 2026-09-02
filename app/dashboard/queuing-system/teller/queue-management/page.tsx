"use client"

import * as React from "react"
import { toast } from "sonner"

import { TellerSidebar } from "@/components/teller-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { todayLabel } from "@/lib/queue-store"
import { transactionName, transactionSlots, transactionsApiUrl, windowLabel, type DbTransaction } from "@/lib/db-transactions"
import {
  adminQueueOptionsForWindow,
  adminWindowOptions,
  uniqueTransactionNames,
  type DbQueueTransaction,
} from "@/lib/db-queue-transactions"
import { useSession } from "@/hooks/use-session"
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpDownIcon,
  Delete02Icon,
  FilterHorizontalIcon,
  LeftToRightListBulletIcon,
  MoreHorizontalCircle01Icon,
  RefreshCwIcon,
  SearchIcon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const columns = [
  { key: "transaction", label: "Transaction" },
  { key: "window", label: "Window" },
  { key: "slots", label: "Slots" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

const statusClass = {
  Active: "bg-emerald-500 font-medium text-white",
  Inactive: "border border-slate-500/50 text-muted-foreground",
}

export default function Page() {
  const session = useSession()
  const [plans, setPlans] = React.useState<DbTransaction[]>([])
  const [adminQueues, setAdminQueues] = React.useState<DbQueueTransaction[]>([])
  const [selectedWindowNumber, setSelectedWindowNumber] = React.useState<number | null>(null)
  const [selectedTransactionNames, setSelectedTransactionNames] = React.useState<string[]>([])
  const [transactionsOpen, setTransactionsOpen] = React.useState(false)
  const [slotCount, setSlotCount] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [newOpen, setNewOpen] = React.useState(false)
  const [filterStatus, setFilterStatus] = React.useState("All")
  const [showFilters, setShowFilters] = React.useState(false)
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("transaction")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({
    transaction: true,
    window: true,
    slots: true,
    date: true,
    status: true,
    actions: true,
  })

  const refresh = React.useCallback(async () => {
    if (!session) return
    const response = await fetch(transactionsApiUrl(session))
    const payload = await response.json()
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not load transactions.")
      return
    }
    setPlans(Array.isArray(payload) ? payload : [])
  }, [session])

  const refreshAdminQueues = React.useCallback(async () => {
    const response = await fetch("/api/queue-transactions")
    const payload = await response.json()
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not load admin transactions.")
      return
    }
    setAdminQueues(Array.isArray(payload) ? payload : [])
  }, [])

  React.useEffect(() => {
    if (!session) return
    void refresh()
    void refreshAdminQueues()
  }, [refresh, refreshAdminQueues, session])

  const today = todayLabel()
  const rows = plans.map((plan) => {
    const name = transactionName(plan)
    const usedToday = Number(plan.used_today ?? 0)
    const slots = transactionSlots(plan)
    const remaining = Number(plan.remaining_today ?? Math.max(0, slots - usedToday))
    const dateValue = plan.transaction_date || plan.created_at
    const created = dateValue ? new Date(dateValue) : null
    const percent = slots > 0 ? Math.round((usedToday / slots) * 100) : 0
    return {
      id: String(plan.id),
      transaction: name,
      window: windowLabel(plan.window_number),
      slots,
      usedToday,
      remaining,
      percent: Math.min(100, Math.max(0, percent)),
      date: created && !Number.isNaN(created.getTime())
        ? created.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })
        : today,
      status: (plan.status === "Inactive" || plan.status === "cancelled" || plan.status === "completed"
        ? "Inactive"
        : "Active") as "Active" | "Inactive",
    }
  })

  const filteredRows = rows
    .filter((row) =>
      `${row.transaction} ${row.window} ${row.slots} ${row.usedToday} ${row.remaining} ${row.percent}% ${row.date} ${row.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .filter((row) => filterStatus === "All" || row.status === filterStatus)
    .sort((first, second) => {
      if (sortKey === "actions") return 0
      if (sortKey === "slots") {
        const result = first.percent - second.percent
        return sortAscending ? result : -result
      }
      const result = String(first[sortKey]).localeCompare(String(second[sortKey]), undefined, { numeric: true })
      return sortAscending ? result : -result
    })

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const toggleSort = (key: ColumnKey) => {
    if (key === "actions") return
    if (sortKey === key) setSortAscending((ascending) => !ascending)
    else {
      setSortKey(key)
      setSortAscending(true)
    }
  }

  const resetTable = () => {
    setSearch("")
    setFilterStatus("All")
    setShowFilters(false)
    setSortKey("transaction")
    setSortAscending(true)
    setPage(1)
    setPageSize(10)
    setVisibleColumns({
      transaction: true,
      window: true,
      slots: true,
      date: true,
      status: true,
      actions: true,
    })
  }

  const windowOptions = adminWindowOptions(adminQueues)
  const queueOptions = adminQueueOptionsForWindow(adminQueues, selectedWindowNumber)
  const transactionNames = uniqueTransactionNames(queueOptions)

  const resetCreateForm = () => {
    setSelectedWindowNumber(null)
    setSelectedTransactionNames([])
    setTransactionsOpen(false)
    setSlotCount("")
  }

  const toggleTransactionName = (name: string) => {
    setSelectedTransactionNames((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name]
    )
  }

  const createPlan = async () => {
    const windowNumber = selectedWindowNumber
    const slots = Number(slotCount)
    const transactions = uniqueTransactionNames(
      selectedTransactionNames.map((transaction) => ({ transaction }))
    )
    if (windowNumber == null || !Number.isInteger(windowNumber) || windowNumber < 1 || transactions.length === 0 || !Number.isInteger(slots) || slots < 1) {
      toast.error("Select a window, at least one transaction, and enter slots.")
      return
    }
    if (slots > 200) {
      toast.error("You can set up to 200 slots in one day.")
      return
    }

    if (!session) {
      toast.error("Sign in with a teller account first.")
      return
    }

    const windowName = windowLabel(windowNumber)
    setSaving(true)
    try {
      const saved: string[] = []
      for (const transaction of transactions) {
        const response = await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transaction_number: transaction,
            window_number: windowNumber,
            slots,
            user_id: session.id,
            email: session.email,
          }),
        })
        const payload = await response.json()
        if (!response.ok) {
          toast.error(
            saved.length > 0
              ? `Saved ${saved.join(", ")}, but ${transaction} failed: ${typeof payload.error === "string" ? payload.error : "Could not save transaction."}`
              : typeof payload.error === "string"
                ? payload.error
                : "Could not save transaction."
          )
          if (saved.length > 0) await refresh()
          return
        }
        saved.push(transaction)
      }

      await refresh()
      setNewOpen(false)
      resetCreateForm()
      setPage(1)
      toast.success(
        saved.length === 1
          ? `${saved[0]} was saved with ${slots} slots at ${windowName}.`
          : `${saved.length} transactions were saved with ${slots} slots at ${windowName}.`
      )
    } catch {
      toast.error("Could not save transaction to the database.")
    } finally {
      setSaving(false)
    }
  }

  const removePlan = async (id: string) => {
    const response = await fetch(`/api/transactions/${id}`, { method: "DELETE" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not delete transaction.")
      return
    }
    await refresh()
    toast.success("Transaction removed.")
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
        <SiteHeader title="Queue Management" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Queue Management</h1>
              <p className="mt-1 text-base text-muted-foreground">
                Create your teller transactions with a window number and daily slots. Each teller only sees the rows they add.
              </p>
            </div>
            <Button
              size="lg"
              className="bg-orange-500 text-black hover:bg-orange-400"
              onPress={() => {
                resetCreateForm()
                setNewOpen(true)
                void refreshAdminQueues()
              }}
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              New
            </Button>
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative w-full max-w-xs">
                <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search queue transactions"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setPage(1)
                  }}
                  className="h-10 pl-11 text-base"
                />
              </div>
              <Button variant="outline" size="lg" onPress={() => setShowFilters((open) => !open)}>
                <HugeiconsIcon icon={FilterHorizontalIcon} strokeWidth={2} />
                Filters
              </Button>
              {showFilters ? (
                <select
                  aria-label="Filter by status"
                  value={filterStatus}
                  onChange={(event) => {
                    setFilterStatus(event.target.value)
                    setPage(1)
                  }}
                  className="h-10 rounded-md border bg-background px-2 text-sm"
                >
                  <option>All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              ) : null}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Button variant="outline" size="lg" onPress={() => setShowColumns((open) => !open)}>
                  <HugeiconsIcon icon={LeftToRightListBulletIcon} strokeWidth={2} />
                  Columns
                  <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} />
                </Button>
                {showColumns ? (
                  <div className="absolute right-0 top-10 z-20 grid w-44 gap-0.5 rounded-xl border bg-popover p-2 text-sm shadow-lg">
                    {columns.map((column) => (
                      <button
                        key={column.key}
                        type="button"
                        onClick={() => setVisibleColumns((current) => ({ ...current, [column.key]: !current[column.key] }))}
                        className="flex h-9 items-center justify-between rounded-md px-2 text-left hover:bg-muted"
                      >
                        {column.label}
                        {visibleColumns[column.key] ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}>
                <HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} />
              </Button>
            </div>
          </div>
          <div className="min-h-0 w-full max-w-full flex-1 overflow-hidden rounded-lg border">
            <table className="w-full table-fixed text-sm">
              <thead className="bg-muted/70">
                <tr className="border-b">
                  {columns
                    .filter((column) => visibleColumns[column.key])
                    .map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        className={`h-12 px-3 text-left font-medium ${column.key === "slots" ? "w-[28%]" : ""} ${column.key === "actions" ? "w-16" : ""}`}
                      >
                        <button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-2">
                          {column.label}
                          {column.key !== "actions" ? (
                            <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="size-3.5 text-muted-foreground" />
                          ) : null}
                        </button>
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                      No queue transactions yet.
                    </td>
                  </tr>
                ) : null}
                {visibleRows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0">
                    {visibleColumns.transaction ? <td className="truncate px-3 py-3 font-medium">{row.transaction}</td> : null}
                    {visibleColumns.window ? <td className="px-3 py-3">{row.window}</td> : null}
                    {visibleColumns.slots ? (
                      <td className="px-3 py-3">
                        <div className="grid min-w-[10rem] gap-1">
                          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                            <span>
                              {row.usedToday}/{row.slots} used
                            </span>
                            <span className="text-muted-foreground">{row.percent}%</span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={row.percent}
                            aria-label={`${row.usedToday} of ${row.slots} slots used, ${row.remaining} remaining`}
                          >
                            <div
                              className="h-full rounded-full bg-orange-500 transition-[width]"
                              style={{ width: `${row.percent}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-muted-foreground">{row.remaining} remaining</p>
                        </div>
                      </td>
                    ) : null}
                    {visibleColumns.date ? <td className="px-3 py-3">{row.date}</td> : null}
                    {visibleColumns.status ? (
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${statusClass[row.status]}`}>{row.status}</span>
                      </td>
                    ) : null}
                    {visibleColumns.actions ? (
                      <td className="px-3 py-3">
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${row.transaction}`}>
                            <HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} />
                          </Button>
                          <DropdownMenu className="min-w-32" placement="bottom end">
                            <DropdownMenuItem variant="destructive" onAction={() => void removePlan(row.id)}>
                              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenu>
                        </DropdownMenuTrigger>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center">
            <span>
              Showing {visibleRows.length} of {filteredRows.length} results
            </span>
            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value))
                  setPage(1)
                }}
                className="h-8 rounded-md border bg-background px-2 text-foreground"
              >
                <option value="10">10 / page</option>
                <option value="20">20 / page</option>
                <option value="50">50 / page</option>
              </select>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" isDisabled={currentPage === 1} onPress={() => setPage((current) => Math.max(1, current - 1))}>
                  <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
                  Previous
                </Button>
                <Button variant="ghost" size="sm" isDisabled={currentPage === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))}>
                  Next
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Dialog
          isOpen={newOpen}
          onOpenChange={(open) => {
            setNewOpen(open)
            if (!open) resetCreateForm()
          }}
          className="w-[calc(100%-2rem)] !max-w-lg"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Transaction</DialogTitle>
            <DialogDescription>Select a window, then open Transactions and click each name to check it. Enter slots, then create.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="queue-window-number">Window</Label>
              <select
                id="queue-window-number"
                name="window-number"
                value={selectedWindowNumber ?? ""}
                onChange={(event) => {
                  const nextWindow = Number(event.target.value)
                  setSelectedWindowNumber(Number.isInteger(nextWindow) && nextWindow > 0 ? nextWindow : null)
                  setSelectedTransactionNames([])
                  setTransactionsOpen(false)
                }}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select a window</option>
                {windowOptions.map((windowNumber) => (
                  <option key={windowNumber} value={windowNumber}>
                    {windowLabel(windowNumber)}
                  </option>
                ))}
              </select>
              {windowOptions.length === 0 ? (
                <p className="text-xs text-muted-foreground">No admin windows yet. Add them in Manage Queues first.</p>
              ) : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="queue-transaction">Transactions</Label>
              <div className="relative">
                <button
                  id="queue-transaction"
                  type="button"
                  disabled={selectedWindowNumber == null || transactionNames.length === 0}
                  onClick={() => setTransactionsOpen((open) => !open)}
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className={selectedTransactionNames.length === 0 ? "text-muted-foreground" : ""}>
                    {selectedWindowNumber == null
                      ? "Select a window first"
                      : selectedTransactionNames.length === 0
                        ? "Select a transaction"
                        : selectedTransactionNames.length === 1
                          ? selectedTransactionNames[0]
                          : `${selectedTransactionNames.length} transactions selected`}
                  </span>
                  <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} className="size-4 text-muted-foreground" />
                </button>
                {transactionsOpen && selectedWindowNumber != null && transactionNames.length > 0 ? (
                  <div className="absolute top-11 z-20 max-h-52 w-full overflow-y-auto rounded-md border bg-popover py-1 shadow-lg">
                    {transactionNames.map((name) => {
                      const isSelected = selectedTransactionNames.includes(name)
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleTransactionName(name)}
                          className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                        >
                          <span>{name}</span>
                          {isSelected ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4 shrink-0 text-orange-500" /> : null}
                        </button>
                      )
                    })}
                  </div>
                ) : null}
              </div>
              {selectedWindowNumber != null && transactionNames.length === 0 ? (
                <p className="text-xs text-muted-foreground">No transactions for {windowLabel(selectedWindowNumber)}.</p>
              ) : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="queue-slots">Slots</Label>
              <Input
                id="queue-slots"
                name="slots"
                type="number"
                min={1}
                max={200}
                value={slotCount}
                onChange={(event) =>
                  setSlotCount(typeof event === "string" ? event : event.currentTarget.value)
                }
                placeholder="e.g. 40"
                className="h-10"
              />
              <p className="text-xs text-muted-foreground">Queue numbers issued for today at this window.</p>
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button
                type="button"
                isDisabled={saving}
                className="bg-orange-500 text-black hover:bg-orange-400"
                onPress={() => void createPlan()}
              >
                {saving
                  ? "Saving..."
                  : selectedTransactionNames.length > 1
                    ? `Create ${selectedTransactionNames.length} Transactions`
                    : "Create Transaction"}
              </Button>
            </div>
          </div>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
