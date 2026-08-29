"use client"

import * as React from "react"

import { QueuingSidebar } from "@/components/queuing-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Textarea } from "@/components/ui/textarea"
import { Add01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUpDownIcon, FilterHorizontalIcon, LeftToRightListBulletIcon, MoreHorizontalCircle01Icon, RefreshCwIcon, SearchIcon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const employees = [
  ["Roniolou Varquez", "ronilouvarquez@ckcm.edu.ph", "Registrar", "EMP-001", "01/15/2024", "Full-time", "Active"],
  ["Jane Lumnigkit", "daicyerijane.lumingkit@nmsc.edu.ph", "Teller", "EMP-002", "06/03/2024", "Full-time", "Active"],
  ["Charilyn Alipaopao", "charilynalipaopao82@gmail.com", "Cashier", "EMP-003", "09/20/2023", "Part-time", "Inactive"],
] as const

const columns = [
  { key: "name", label: "Name" },
  { key: "employerNumber", label: "Employer Number" },
  { key: "hireDate", label: "Hire Date" },
  { key: "employmentType", label: "Employment Type" },
  { key: "employmentStatus", label: "Employment Status" },
  { key: "designation", label: "Designation" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

export default function Page() {
  const [search, setSearch] = React.useState("")
  const [newEmployeeOpen, setNewEmployeeOpen] = React.useState(false)
  const [filterStatus, setFilterStatus] = React.useState("All")
  const [showFilters, setShowFilters] = React.useState(false)
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("name")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({ name: true, designation: true, employerNumber: true, hireDate: true, employmentType: true, employmentStatus: true, actions: true })

  const filteredEmployees = employees
    .filter((employee) => employee.some((value) => value.toLowerCase().includes(search.toLowerCase())))
    .filter((employee) => filterStatus === "All" || employee[6] === filterStatus)
    .sort((first, second) => {
      const indexes: Record<ColumnKey, number> = { name: 0, designation: 2, employerNumber: 3, hireDate: 4, employmentType: 5, employmentStatus: 6, actions: 0 }
      const result = first[indexes[sortKey]].localeCompare(second[indexes[sortKey]])
      return sortAscending ? result : -result
    })
  const pageCount = Math.max(1, Math.ceil(filteredEmployees.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const toggleSort = (key: ColumnKey) => {
    if (key === "actions") return
    if (sortKey === key) setSortAscending((ascending) => !ascending)
    else { setSortKey(key); setSortAscending(true) }
  }
  const resetTable = () => {
    setSearch(""); setFilterStatus("All"); setShowFilters(false); setSortKey("name"); setSortAscending(true); setPage(1); setPageSize(10)
    setVisibleColumns({ name: true, designation: true, employerNumber: true, hireDate: true, employmentType: true, employmentStatus: true, actions: true })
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
        <SiteHeader title="Employees" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Employees</h1>
              <p className="mt-1 text-base text-muted-foreground">Manage employee information and profiles.</p>
            </div>
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewEmployeeOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />New
            </Button>
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative w-full max-w-xs">
                <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input aria-label="Search employees" placeholder="Search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} className="h-10 pl-11 text-base" />
              </div>
              <Button variant="outline" size="lg" onPress={() => setShowFilters((open) => !open)}><HugeiconsIcon icon={FilterHorizontalIcon} strokeWidth={2} />Filters</Button>
              {showFilters ? <select aria-label="Filter by status" value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setPage(1) }} className="h-10 rounded-md border bg-background px-2 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select> : null}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Button variant="outline" size="lg" onPress={() => setShowColumns((open) => !open)}><HugeiconsIcon icon={LeftToRightListBulletIcon} strokeWidth={2} />Columns<HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} /></Button>
                {showColumns ? <div className="absolute right-0 top-10 z-20 grid w-40 gap-0.5 rounded-xl border bg-popover p-2 text-sm shadow-lg">{columns.map((column) => <button key={column.key} type="button" onClick={() => setVisibleColumns((current) => ({ ...current, [column.key]: !current[column.key] }))} className="flex h-9 items-center justify-between rounded-md px-2 text-left hover:bg-muted">{column.label}{visibleColumns[column.key] ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" /> : null}</button>)}</div> : null}
              </div>
              <Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}><HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} /></Button>
            </div>
          </div>
          <div className="min-h-0 w-full max-w-full overflow-hidden rounded-lg border">
            <table className="w-full table-fixed text-sm">
              <thead className="bg-muted/70">
                <tr className="border-b">
                  {columns.filter((column) => visibleColumns[column.key]).map((column) => <th key={column.key} scope="col" className="h-12 px-3 text-left font-medium"><button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-2">{column.label}{column.key !== "actions" ? <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="size-3.5 text-muted-foreground" /> : null}</button></th>)}
                </tr>
              </thead>
              <tbody>
                {visibleEmployees.map(([name, email, designation, employerNumber, hireDate, employmentType, employmentStatus]) => <tr key={email} className="border-b last:border-0">{visibleColumns.name ? <td className="px-3 py-3 font-medium"><div className="flex items-center gap-3"><Avatar><AvatarFallback>{name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</AvatarFallback></Avatar><div className="min-w-0"><div className="truncate">{name}</div><div className="truncate text-xs font-normal text-muted-foreground">{email}</div></div></div></td> : null}{visibleColumns.employerNumber ? <td className="px-3 py-3">{employerNumber}</td> : null}{visibleColumns.hireDate ? <td className="px-3 py-3">{hireDate}</td> : null}{visibleColumns.employmentType ? <td className="px-3 py-3">{employmentType}</td> : null}{visibleColumns.employmentStatus ? <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${employmentStatus === "Active" ? "bg-emerald-500 font-medium text-white" : "border border-slate-500/50 text-muted-foreground"}`}>{employmentStatus}</span></td> : null}{visibleColumns.designation ? <td className="px-3 py-3">{designation}</td> : null}{visibleColumns.actions ? <td className="px-3 py-3"><Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`}><HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} /></Button></td> : null}</tr>)}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center"><span>Showing {visibleEmployees.length} of {filteredEmployees.length} results</span><div className="flex items-center justify-between gap-5 sm:justify-end"><select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }} className="h-8 rounded-md border bg-background px-2 text-foreground"><option value="10">10 / page</option><option value="20">20 / page</option><option value="50">50 / page</option></select><div className="flex items-center gap-1"><Button variant="ghost" size="sm" isDisabled={currentPage === 1} onPress={() => setPage((current) => Math.max(1, current - 1))}><HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />Previous</Button><Button variant="ghost" size="sm" isDisabled={currentPage === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))}>Next<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} /></Button></div></div></div>
        </main>
        <Dialog isOpen={newEmployeeOpen} onOpenChange={setNewEmployeeOpen} className="w-[calc(100%-2rem)] !max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto sm:!max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Employee</DialogTitle>
            <DialogDescription>Create the basic details for your Employee.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="employee-membership">Membership</Label>
              <select id="employee-membership" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                <option>Select a membership</option>
                <option>Faculty</option>
                <option>Staff</option>
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="employee-designation">Designations</Label>
              <select id="employee-designation" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                <option>Select designations</option>
                <option>Registrar</option>
                <option>Teller</option>
                <option>Cashier</option>
              </select>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="employee-hire-date">Hire Date</Label>
                <Input id="employee-hire-date" type="date" className="h-10" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="employee-office-location">Office Location</Label>
                <select id="employee-office-location" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                  <option>Select an office location</option>
                  <option>Main Office</option>
                  <option>Finance Office</option>
                </select>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="employee-type">Employment Type</Label>
                <select id="employee-type" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                  <option>Select employment type</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="employee-status">Employment Status</Label>
                <select id="employee-status" className="h-10 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                  <option>Select employment status</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="employee-notes">Notes</Label>
              <Textarea id="employee-notes" className="min-h-28" />
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="button" className="bg-orange-500 text-black hover:bg-orange-400">Create Employee</Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
