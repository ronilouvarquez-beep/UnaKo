"use client"

import * as React from "react"
import { toast } from "sonner"

import { RegistrarSidebar } from "@/components/registrar-sidebar"
import { SiteHeader } from "@/components/site-header"
import { useQueueRegistrations } from "@/hooks/use-queue-registrations"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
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
  PrinterIcon,
  SearchIcon,
  Tick02Icon,
  UnfoldMoreIcon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { announceNumber } from "@/lib/announce"
import {
  adminQueueOptions,
  uniqueTransactionNames,
  windowsForTransactionName,
  type DbQueueTransaction,
} from "@/lib/db-queue-transactions"
import { windowLabel } from "@/lib/db-transactions"
import {
  nextPriorityRegistrationNumber,
  nextRegistrationNumber,
  registrationAsTicket,
} from "@/lib/db-queue-registrations"
import type { QueueStatus } from "@/lib/queue-store"

const columns = [
  { key: "queueNumber", label: "Queue Number" },
  { key: "transaction", label: "Transaction" },
  { key: "window", label: "Window" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

type RegistrationSummary = {
  transaction: string
  queueNumber: string
  window: string
  windowNumber: number
  issuedAt: Date
  priorityLabels: string[]
}

const priorityOptions = [
  { id: "pwd", label: "PWD" },
  { id: "pregnant", label: "Pregnant" },
  { id: "senior", label: "Senior Citizen" },
] as const

const statusClass: Record<QueueStatus, string> = {
  Waiting: "border border-orange-500/50 text-orange-400",
  Serving: "bg-orange-500 font-medium text-black",
  Completed: "bg-emerald-500 font-medium text-white",
}

export default function Page() {
  const { rows: dbRegistrations, refresh: refreshRegistrations } = useQueueRegistrations()
  const registrations = dbRegistrations.map((row) => ({
    ...registrationAsTicket(row),
    id: row.id,
  }))
  const [adminQueues, setAdminQueues] = React.useState<DbQueueTransaction[]>([])
  const [selectedTransaction, setSelectedTransaction] = React.useState("")
  const [selectedWindowNumber, setSelectedWindowNumber] = React.useState<number | null>(null)
  const [selectedPriorities, setSelectedPriorities] = React.useState<string[]>([])
  const [search, setSearch] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [newRegistrationOpen, setNewRegistrationOpen] = React.useState(false)
  const [summaryOpen, setSummaryOpen] = React.useState(false)
  const [summary, setSummary] = React.useState<RegistrationSummary | null>(null)
  const [filterStatus, setFilterStatus] = React.useState("All")
  const [showFilters, setShowFilters] = React.useState(false)
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("queueNumber")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({
    queueNumber: true,
    transaction: true,
    window: true,
    date: true,
    status: true,
    actions: true,
  })

  const filteredRegistrations = registrations
    .filter((registration) =>
      Object.values(registration).some((value) =>
        String(value).toLowerCase().includes(search.toLowerCase())
      )
    )
    .filter((registration) => filterStatus === "All" || registration.status === filterStatus)
    .sort((first, second) => {
      if (sortKey === "actions") return 0
      const result = first[sortKey].localeCompare(second[sortKey])
      return sortAscending ? result : -result
    })
  const pageCount = Math.max(1, Math.ceil(filteredRegistrations.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRegistrations = filteredRegistrations.slice((currentPage - 1) * pageSize, currentPage * pageSize)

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
    setSortKey("queueNumber")
    setSortAscending(true)
    setPage(1)
    setPageSize(10)
    setVisibleColumns({
      queueNumber: true,
      transaction: true,
      window: true,
      date: true,
      status: true,
      actions: true,
    })
  }

  const refreshAdminQueues = React.useCallback(async () => {
    const response = await fetch("/api/queue-transactions")
    const payload = await response.json()
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not load transactions.")
      return
    }
    setAdminQueues(Array.isArray(payload) ? payload : [])
  }, [])

  React.useEffect(() => {
    void refreshAdminQueues()
  }, [refreshAdminQueues])

  const transactionNames = uniqueTransactionNames(adminQueueOptions(adminQueues))
  const belongingWindows = windowsForTransactionName(adminQueues, selectedTransaction)
  const isPriority = selectedPriorities.length > 0
  const nextNumber =
    selectedWindowNumber == null
      ? ""
      : isPriority
        ? nextPriorityRegistrationNumber(dbRegistrations, selectedWindowNumber)
        : nextRegistrationNumber(dbRegistrations, selectedWindowNumber)
  const selectedPriorityLabels = priorityOptions
    .filter((option) => selectedPriorities.includes(option.id))
    .map((option) => option.label)

  const resetCreateForm = () => {
    setSelectedTransaction("")
    setSelectedWindowNumber(null)
    setSelectedPriorities([])
  }

  const togglePriority = (id: string) => {
    setSelectedPriorities((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  const selectTransaction = (name: string) => {
    setSelectedTransaction(name)
    const windows = windowsForTransactionName(adminQueues, name)
    setSelectedWindowNumber(windows[0] ?? null)
  }

  const openSummary = () => {
    if (!selectedTransaction || selectedWindowNumber == null || !nextNumber) {
      toast.error("Select a transaction first.")
      return
    }
    setSummary({
      transaction: selectedTransaction,
      queueNumber: nextNumber,
      window: windowLabel(selectedWindowNumber),
      windowNumber: selectedWindowNumber,
      issuedAt: new Date(),
      priorityLabels: selectedPriorityLabels,
    })
    setNewRegistrationOpen(false)
    setSummaryOpen(true)
  }

  const addRegistration = async () => {
    if (!summary || saving) return
    setSaving(true)
    try {
      const response = await fetch("/api/queue-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transaction_type: summary.transaction,
          transaction_number: summary.queueNumber,
          window_number: summary.windowNumber,
          registered_at: summary.issuedAt.toISOString(),
          status: "waiting",
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(typeof payload.error === "string" ? payload.error : "Could not save registration.")
        return
      }

      await refreshRegistrations()
      setSummaryOpen(false)
      setSummary(null)
      resetCreateForm()
      setPage(1)
      toast.success(`${summary.transaction} was registered as ${summary.queueNumber}.`)
    } catch {
      toast.error("Could not save registration.")
    } finally {
      setSaving(false)
    }
  }

  const printSummary = () => {
    if (!summary) return
    const date = summary.issuedAt.toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    const time = summary.issuedAt.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    })
    const popup = window.open("", "_blank", "width=420,height=560")
    if (!popup) {
      toast.error("Allow pop-ups to print the summary.")
      return
    }
    const escapeHtml = (value: string) =>
      value.replace(/[&<>"']/g, (char) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char
      )
    const safeTransaction = escapeHtml(summary.transaction)
    const safeNumber = escapeHtml(summary.queueNumber)
    const safePriority = escapeHtml(summary.priorityLabels.join(", ") || "None")
    popup.document.write(`<!DOCTYPE html>
<html>
  <head>
    <title>${safeNumber}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
      h1 { margin: 0 0 8px; font-size: 20px; }
      p { margin: 0 0 24px; color: #555; }
      .row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid #ddd; }
      .label { color: #666; }
      .value { font-weight: 700; }
      .number { font-size: 36px; letter-spacing: 0.04em; }
    </style>
  </head>
  <body>
    <h1>Registration Summary</h1>
    <p>Christ the King College de Maranding, Inc.</p>
    <div class="row"><span class="label">Transaction</span><span class="value">${safeTransaction}</span></div>
    <div class="row"><span class="label">Queue number</span><span class="value number">${safeNumber}</span></div>
    <div class="row"><span class="label">Priority</span><span class="value">${safePriority}</span></div>
    <div class="row"><span class="label">Date</span><span class="value">${date}</span></div>
    <div class="row"><span class="label">Time</span><span class="value">${time}</span></div>
  </body>
</html>`)
    popup.document.close()
    popup.focus()
    popup.print()
  }

  const updateRegistrationStatus = async (id: string, status: "serving" | "completed") => {
    const response = await fetch(`/api/queue-registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not update registration.")
      return false
    }
    await refreshRegistrations()
    return true
  }

  const callRegistration = async (registration: { id: string; queueNumber: string; transaction: string }) => {
    const updated = await updateRegistrationStatus(registration.id, "serving")
    if (updated) announceNumber(registration.queueNumber, registration.transaction)
  }

  const completeRegistration = async (id: string) => {
    await updateRegistrationStatus(id, "completed")
  }

  const removeRegistration = async (id: string) => {
    const response = await fetch(`/api/queue-registrations/${id}`, { method: "DELETE" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not delete registration.")
      return
    }
    await refreshRegistrations()
    toast.success("Registration removed.")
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
      <RegistrarSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Registration" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Registration</h1>
              <p className="mt-1 text-base text-muted-foreground">
                Manage student queue registrations for the registrar office.
              </p>
            </div>
            <Button
              size="lg"
              className="bg-orange-500 text-black hover:bg-orange-400"
              onPress={() => {
                resetCreateForm()
                setNewRegistrationOpen(true)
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
                  aria-label="Search registrations"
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
                  <option>Waiting</option>
                  <option>Serving</option>
                  <option>Completed</option>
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
                {visibleRegistrations.map((registration) => (
                  <tr key={registration.id} className="border-b last:border-0">
                    {visibleColumns.queueNumber ? <td className="px-3 py-3 font-medium">{registration.queueNumber}</td> : null}
                    {visibleColumns.transaction ? <td className="truncate px-3 py-3">{registration.transaction}</td> : null}
                    {visibleColumns.window ? <td className="px-3 py-3">{registration.window}</td> : null}
                    {visibleColumns.date ? <td className="px-3 py-3">{registration.date}</td> : null}
                    {visibleColumns.status ? (
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${statusClass[registration.status]}`}>
                          {registration.status}
                        </span>
                      </td>
                    ) : null}
                    {visibleColumns.actions ? (
                      <td className="px-3 py-3">
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${registration.queueNumber}`}>
                            <HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} />
                          </Button>
                          <DropdownMenu className="min-w-32" placement="bottom end">
                            {registration.status === "Waiting" ? (
                              <DropdownMenuItem onAction={() => callRegistration(registration)}>
                                <HugeiconsIcon icon={VolumeHighIcon} strokeWidth={2} />
                                Call
                              </DropdownMenuItem>
                            ) : null}
                            {registration.status === "Serving" ? (
                              <DropdownMenuItem onAction={() => completeRegistration(registration.id)}>
                                <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
                                Complete
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem variant="destructive" onAction={() => removeRegistration(registration.id)}>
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
              Showing {visibleRegistrations.length} of {filteredRegistrations.length} results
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
          isOpen={newRegistrationOpen}
          onOpenChange={(open) => {
            setNewRegistrationOpen(open)
            if (!open) resetCreateForm()
          }}
          className="w-[calc(100%-2rem)] !max-w-lg"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Registration</DialogTitle>
            <DialogDescription>
              Select a transaction first. The window it belongs to will appear, and the next queue number for that window is assigned automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="registration-transaction">Transaction</Label>
              <select
                id="registration-transaction"
                name="transaction"
                value={selectedTransaction}
                onChange={(event) => selectTransaction(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select a transaction</option>
                {transactionNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {transactionNames.length === 0 ? (
                <p className="text-xs text-muted-foreground">No admin transactions yet. Add them in Manage Queues first.</p>
              ) : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="registration-window">Window</Label>
              {belongingWindows.length > 1 ? (
                <select
                  id="registration-window"
                  value={selectedWindowNumber ?? ""}
                  onChange={(event) => setSelectedWindowNumber(Number(event.target.value))}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {belongingWindows.map((windowNumber) => (
                    <option key={windowNumber} value={windowNumber}>
                      {windowLabel(windowNumber)}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="registration-window"
                  readOnly
                  value={selectedWindowNumber ? windowLabel(selectedWindowNumber) : ""}
                  placeholder="Select a transaction to see its window"
                  className="h-10 bg-muted"
                />
              )}
            </div>
            <div className="grid gap-1.5">
              <Label>Priority number</Label>
              <div className="grid gap-2 rounded-md border px-3 py-2">
                {priorityOptions.map((option) => (
                  <label key={option.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedPriorities.includes(option.id)}
                      onChange={() => togglePriority(option.id)}
                      className="size-4 accent-orange-500"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Check PWD, pregnant, or senior citizen to issue a priority number.
              </p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="registration-number">Queue number</Label>
              <Input
                id="registration-number"
                readOnly
                value={nextNumber}
                placeholder="Assigned after you select a transaction"
                className="h-10 bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                {isPriority
                  ? "Priority numbers are assigned separately for each window."
                  : "Numbers continue in order for each window."}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button
                type="button"
                isDisabled={!selectedTransaction || selectedWindowNumber == null}
                className="bg-orange-500 text-black hover:bg-orange-400"
                onPress={openSummary}
              >
                Create Registration
              </Button>
            </div>
          </div>
        </Dialog>
        <Dialog
          isOpen={summaryOpen}
          onOpenChange={(open) => {
            setSummaryOpen(open)
            if (!open) {
              setSummary(null)
              resetCreateForm()
            }
          }}
          className="w-[calc(100%-2rem)] !max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Registration Summary</DialogTitle>
            <DialogDescription>Review the queue ticket, then print it or add it to the list.</DialogDescription>
          </DialogHeader>
          {summary ? (
            <div className="grid gap-4">
              <div className="grid gap-3 rounded-lg border p-4">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Transaction</span>
                  <span className="text-right font-medium">{summary.transaction}</span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Queue number</span>
                  <span className="text-right text-3xl font-semibold tracking-tight text-orange-400">{summary.queueNumber}</span>
                </div>
                {summary.priorityLabels.length > 0 ? (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-sm text-muted-foreground">Priority</span>
                    <span className="text-right font-medium">{summary.priorityLabels.join(", ")}</span>
                  </div>
                ) : null}
                <div className="flex items-start justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Date</span>
                  <span className="text-right font-medium">
                    {summary.issuedAt.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Time</span>
                  <span className="text-right font-medium">
                    {summary.issuedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" })}
                  </span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onPress={printSummary}>
                  <HugeiconsIcon icon={PrinterIcon} strokeWidth={2} />
                  Print
                </Button>
                <Button type="button" className="bg-orange-500 text-black hover:bg-orange-400" isDisabled={saving} onPress={addRegistration}>
                  <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
                  Add
                </Button>
              </div>
            </div>
          ) : null}
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
