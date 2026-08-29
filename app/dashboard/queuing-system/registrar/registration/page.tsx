"use client"

import * as React from "react"

import { RegistrarSidebar } from "@/components/registrar-sidebar"
import { SiteHeader } from "@/components/site-header"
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
  PencilEdit01Icon,
  RefreshCwIcon,
  SearchIcon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

type Registration = {
  name: string
  email: string
  studentId: string
  queueNumber: string
  transaction: string
  window: string
  date: string
  status: "Waiting" | "Serving" | "Completed"
}

const initialRegistrations: Registration[] = [
  { name: "Maria Santos", email: "maria.santos@ckcm.edu.ph", studentId: "2024-0142", queueNumber: "R-110", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Waiting" },
  { name: "Jose Ramirez", email: "jose.ramirez@ckcm.edu.ph", studentId: "2023-0088", queueNumber: "R-111", transaction: "Transcript Request", window: "Window 2", date: "08/29/2026", status: "Waiting" },
  { name: "Ana Cruz", email: "ana.cruz@ckcm.edu.ph", studentId: "2022-0215", queueNumber: "R-108", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Serving" },
  { name: "Paolo Reyes", email: "paolo.reyes@ckcm.edu.ph", studentId: "2024-0301", queueNumber: "R-109", transaction: "Transcript Request", window: "Window 2", date: "08/29/2026", status: "Serving" },
  { name: "Liza Mendoza", email: "liza.mendoza@ckcm.edu.ph", studentId: "2021-0064", queueNumber: "R-104", transaction: "Certification", window: "Window 3", date: "08/29/2026", status: "Serving" },
  { name: "Carlo Dela Cruz", email: "carlo.delacruz@ckcm.edu.ph", studentId: "2023-0190", queueNumber: "R-112", transaction: "Enrollment", window: "Window 1", date: "08/29/2026", status: "Waiting" },
  { name: "Jenny Flores", email: "jenny.flores@ckcm.edu.ph", studentId: "2022-0118", queueNumber: "R-101", transaction: "Enrollment", window: "Window 1", date: "08/28/2026", status: "Completed" },
  { name: "Mark Villanueva", email: "mark.villanueva@ckcm.edu.ph", studentId: "2024-0077", queueNumber: "R-102", transaction: "Certification", window: "Window 3", date: "08/28/2026", status: "Completed" },
]

const columns = [
  { key: "queueNumber", label: "Queue Number" },
  { key: "transaction", label: "Transaction" },
  { key: "window", label: "Window" },
  { key: "date", label: "Date" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

const statusClass: Record<Registration["status"], string> = {
  Waiting: "border border-orange-500/50 text-orange-400",
  Serving: "bg-orange-500 font-medium text-black",
  Completed: "bg-emerald-500 font-medium text-white",
}

export default function Page() {
  const [registrations, setRegistrations] = React.useState(initialRegistrations)
  const [search, setSearch] = React.useState("")
  const [newRegistrationOpen, setNewRegistrationOpen] = React.useState(false)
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
      Object.values(registration).some((value) => value.toLowerCase().includes(search.toLowerCase()))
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

  const createRegistration = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const transaction = formData.get("transaction")?.toString() ?? ""
    const windowName = formData.get("window")?.toString() ?? ""
    if (!transaction || !windowName) return

    const nextNumber = registrations.reduce((highest, registration) => {
      const value = Number(registration.queueNumber.replace("R-", ""))
      return Number.isNaN(value) ? highest : Math.max(highest, value)
    }, 100)

    setRegistrations((current) => [
      {
        name: "",
        email: "",
        studentId: "",
        queueNumber: `R-${String(nextNumber + 1).padStart(3, "0")}`,
        transaction,
        window: windowName,
        date: new Date().toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" }),
        status: "Waiting",
      },
      ...current,
    ])
    setNewRegistrationOpen(false)
    setPage(1)
  }

  const removeRegistration = (queueNumber: string) => {
    setRegistrations((current) => current.filter((registration) => registration.queueNumber !== queueNumber))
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
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewRegistrationOpen(true)}>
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
                  <tr key={registration.queueNumber} className="border-b last:border-0">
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
                            <DropdownMenuItem>
                              <HugeiconsIcon icon={PencilEdit01Icon} strokeWidth={2} />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" onAction={() => removeRegistration(registration.queueNumber)}>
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
          onOpenChange={setNewRegistrationOpen}
          className="w-[calc(100%-2rem)] !max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto sm:!max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Registration</DialogTitle>
            <DialogDescription>Add a transaction to the registrar queuing list.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={createRegistration}>
            <div className="grid gap-1.5">
              <Label htmlFor="registration-transaction">Transaction</Label>
              <select id="registration-transaction" name="transaction" required className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select a transaction</option>
                <option>Enrollment</option>
                <option>Transcript Request</option>
                <option>Certification</option>
                <option>Document Request</option>
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="registration-window">Window</Label>
              <select id="registration-window" name="window" required className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select a window</option>
                <option>Window 1</option>
                <option>Window 2</option>
                <option>Window 3</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="submit" className="bg-orange-500 text-black hover:bg-orange-400">
                Create Registration
              </Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
