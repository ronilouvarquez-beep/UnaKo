"use client"

import * as React from "react"
import { toast } from "sonner"

import { QueuingSidebar } from "@/components/queuing-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { todayLabel } from "@/lib/queue-store"
import { queueTransactionName, type DbQueueTransaction } from "@/lib/db-queue-transactions"
import { windowLabel } from "@/lib/db-transactions"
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
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

const statusClass = {
  Active: "bg-emerald-500 font-medium text-white",
  Inactive: "border border-slate-500/50 text-muted-foreground",
}

function parseWindowNumber(value: string) {
  const match = value.trim().match(/(\d+)/)
  if (!match) return NaN
  return Number(match[1])
}

export default function Page() {
  const [plans, setPlans] = React.useState<DbQueueTransaction[]>([])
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
    date: true,
    status: true,
    actions: true,
  })

  const refresh = React.useCallback(async () => {
    const response = await fetch("/api/queue-transactions")
    const payload = await response.json()
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not load queues.")
      return
    }
    setPlans(Array.isArray(payload) ? payload : [])
  }, [])

  React.useEffect(() => {
    void refresh()
  }, [refresh])

  const today = todayLabel()
  const rows = plans.map((plan) => {
    const dateValue = plan.transaction_date || plan.created_at
    const created = dateValue ? new Date(dateValue) : null
    return {
      id: String(plan.id),
      transaction: queueTransactionName(plan),
      window: windowLabel(plan.window_number),
      date:
        created && !Number.isNaN(created.getTime())
          ? created.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })
          : today,
      status: (plan.status === "Inactive" || plan.status === "cancelled" || plan.status === "completed"
        ? "Inactive"
        : "Active") as "Active" | "Inactive",
    }
  })

  const filteredRows = rows
    .filter((row) =>
      `${row.transaction} ${row.window} ${row.date} ${row.status}`.toLowerCase().includes(search.toLowerCase())
    )
    .filter((row) => filterStatus === "All" || row.status === filterStatus)
    .sort((first, second) => {
      if (sortKey === "actions") return 0
      const result = first[sortKey].localeCompare(second[sortKey], undefined, { numeric: true })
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
      date: true,
      status: true,
      actions: true,
    })
  }

  const createQueue = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const transaction = formData.get("transaction")?.toString().trim() ?? ""
    const windowNumber = parseWindowNumber(formData.get("window")?.toString() ?? "")
    if (!transaction || !Number.isInteger(windowNumber) || windowNumber < 1) {
      toast.error("Enter a transaction and window.")
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/queue-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transaction_type: transaction,
          window_number: windowNumber,
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(typeof payload.error === "string" ? payload.error : "Could not save transaction.")
        return
      }

      await refresh()
      setNewOpen(false)
      setPage(1)
      toast.success(`${transaction} was added to Window ${windowNumber}.`)
    } catch {
      toast.error("Could not save transaction.")
    } finally {
      setSaving(false)
    }
  }

  const removeQueue = async (id: string) => {
    const response = await fetch(`/api/queue-transactions/${id}`, { method: "DELETE" })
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
      <QueuingSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Manage Queues" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Manage Queues</h1>
              <p className="mt-1 text-base text-muted-foreground">
                Add transactions and assign them to a window.
              </p>
            </div>
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              New
            </Button>
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative w-full max-w-xs">
                <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search queues"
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
                      <th key={column.key} scope="col" className="h-12 px-3 text-left font-medium">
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
                    <td colSpan={5} className="px-3 py-10 text-center text-muted-foreground">
                      No queue transactions yet.
                    </td>
                  </tr>
                ) : null}
                {visibleRows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0">
                    {visibleColumns.transaction ? <td className="truncate px-3 py-3 font-medium">{row.transaction}</td> : null}
                    {visibleColumns.window ? <td className="px-3 py-3">{row.window}</td> : null}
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
                            <DropdownMenuItem variant="destructive" onAction={() => void removeQueue(row.id)}>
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
        <Dialog isOpen={newOpen} onOpenChange={setNewOpen} className="w-[calc(100%-2rem)] !max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Transaction</DialogTitle>
            <DialogDescription>Enter a transaction and the window it belongs to.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={createQueue}>
            <div className="grid gap-1.5">
              <Label htmlFor="manage-transaction">Transaction</Label>
              <Input id="manage-transaction" name="transaction" required placeholder="Enter transaction" className="h-10" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="manage-window">Window</Label>
              <Input id="manage-window" name="window" required placeholder="Enter Window" className="h-10" />
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="submit" isDisabled={saving} className="bg-orange-500 text-black hover:bg-orange-400">
                {saving ? "Saving..." : "Create Transaction"}
              </Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
