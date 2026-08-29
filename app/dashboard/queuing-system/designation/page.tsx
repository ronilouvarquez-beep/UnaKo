"use client"

import * as React from "react"

import { QueuingSidebar } from "@/components/queuing-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Add01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUpDownIcon, Delete02Icon, LeftToRightListBulletIcon, MoreHorizontalCircle01Icon, PencilEdit01Icon, RefreshCwIcon, SearchIcon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const designations = [
  ["Registrar", "Administrative office"],
  ["Teller", "Finance office"],
  ["Cashier", "Finance office"],
] as const

const columns = [
  { key: "name", label: "Name" },
  { key: "roles", label: "Roles" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

export default function Page() {
  const [designationRows, setDesignationRows] = React.useState<readonly (readonly [string, string])[]>(designations)
  const [search, setSearch] = React.useState("")
  const [newDesignationOpen, setNewDesignationOpen] = React.useState(false)
  const [designationName, setDesignationName] = React.useState("")
  const [designationDescription, setDesignationDescription] = React.useState("")
  const [designationRole, setDesignationRole] = React.useState("")
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("name")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({ name: true, roles: true })

  const filteredDesignations = designationRows
    .filter((designation) => designation.some((value) => value.toLowerCase().includes(search.toLowerCase())))
    .sort((first, second) => {
      const indexes: Record<ColumnKey, number> = { name: 0, roles: 1 }
      const result = first[indexes[sortKey]].localeCompare(second[indexes[sortKey]])
      return sortAscending ? result : -result
    })
  const pageCount = Math.max(1, Math.ceil(filteredDesignations.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleDesignations = filteredDesignations.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const toggleSort = (key: ColumnKey) => {
    if (sortKey === key) setSortAscending((ascending) => !ascending)
    else { setSortKey(key); setSortAscending(true) }
  }
  const resetTable = () => {
    setSearch(""); setSortKey("name"); setSortAscending(true); setPage(1); setPageSize(10)
    setVisibleColumns({ name: true, roles: true })
  }
  const createDesignation = () => {
    if (!designationName.trim() || !designationRole) return
    const newDesignation: readonly [string, string] = [designationName.trim(), designationRole]
    setDesignationRows((current) => [...current, newDesignation])
    setDesignationName("")
    setDesignationDescription("")
    setDesignationRole("")
    setNewDesignationOpen(false)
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
        <SiteHeader title="Designations" />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-hidden bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Designations</h1>
              <p className="mt-1 text-base text-muted-foreground">Manage employee designations.</p>
            </div>
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewDesignationOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />New
            </Button>
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div className="flex min-w-0 flex-1 items-center gap-3"><div className="relative w-full max-w-xs"><HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search designations" placeholder="Search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} className="h-10 pl-11 text-base" /></div></div><div className="flex items-center gap-3"><div className="relative"><Button variant="outline" size="lg" onPress={() => setShowColumns((open) => !open)}><HugeiconsIcon icon={LeftToRightListBulletIcon} strokeWidth={2} />Columns<HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} /></Button>{showColumns ? <div className="absolute right-0 top-10 z-20 grid w-40 gap-0.5 rounded-xl border bg-popover p-2 text-sm shadow-lg">{columns.map((column) => <button key={column.key} type="button" onClick={() => setVisibleColumns((current) => ({ ...current, [column.key]: !current[column.key] }))} className="flex h-9 items-center justify-between rounded-md px-2 text-left hover:bg-muted">{column.label}{visibleColumns[column.key] ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" /> : null}</button>)}</div> : null}</div><Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}><HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} /></Button></div></div>
          <div className="min-h-0 w-full max-w-full flex-1 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[640px] text-sm"><thead className="bg-muted/70"><tr className="border-b">{columns.filter((column) => visibleColumns[column.key]).map((column) => <th key={column.key} scope="col" className="h-12 px-3 text-left font-medium"><button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-2">{column.label}<HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="size-3.5 text-muted-foreground" /></button></th>)}<th className="w-12 px-3" aria-label="Actions" /></tr></thead><tbody>{visibleDesignations.map(([name, roles]) => <tr key={name} className="border-b last:border-0">{visibleColumns.name ? <td className="px-3 py-3 font-medium">{name}</td> : null}{visibleColumns.roles ? <td className="px-3 py-3 text-muted-foreground">{roles}</td> : null}<td className="px-3 py-3"><DropdownMenuTrigger><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`}><HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} /></Button><DropdownMenu className="min-w-32" placement="bottom end"><DropdownMenuItem><HugeiconsIcon icon={PencilEdit01Icon} strokeWidth={2} />Edit</DropdownMenuItem><DropdownMenuItem variant="destructive"><HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />Delete</DropdownMenuItem></DropdownMenu></DropdownMenuTrigger></td></tr>)}</tbody></table>
          </div>
          <div className="flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center"><span>Showing {visibleDesignations.length} of {filteredDesignations.length} results</span><div className="flex items-center justify-between gap-5 sm:justify-end"><select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }} className="h-8 rounded-md border bg-background px-2 text-foreground"><option value="10">10 / page</option><option value="20">20 / page</option><option value="50">50 / page</option></select><div className="flex items-center gap-1"><Button variant="ghost" size="sm" isDisabled={currentPage === 1} onPress={() => setPage((current) => Math.max(1, current - 1))}><HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />Previous</Button><Button variant="ghost" size="sm" isDisabled={currentPage === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))}>Next<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} /></Button></div></div></div>
        </main>
        <Dialog isOpen={newDesignationOpen} onOpenChange={setNewDesignationOpen} className="w-[calc(100%-2rem)] !max-w-2xl sm:!max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create Designation</DialogTitle>
            <DialogDescription>Create the basic details for your Designation.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="designation-name">Name</Label>
              <Input id="designation-name" value={designationName} onChange={(event) => setDesignationName(event.target.value)} className="h-10 w-full" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="designation-roles">Roles</Label>
              <select id="designation-roles" value={designationRole} onChange={(event) => setDesignationRole(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                <option value="">Select a role</option>
                <option>Registrar</option>
                <option>Teller</option>
                <option>Cashier</option>
              </select>
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="designation-description">Description</Label>
              <Textarea id="designation-description" value={designationDescription} onChange={(event) => setDesignationDescription(event.target.value)} className="min-h-28 w-full" />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="button" onPress={createDesignation} className="bg-orange-500 text-black hover:bg-orange-400">Create Designation</Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
