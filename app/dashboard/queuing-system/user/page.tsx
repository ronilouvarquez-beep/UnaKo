"use client"

import * as React from "react"

import { QueuingSidebar } from "@/components/queuing-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpDownIcon,
  DragDropVerticalIcon,
  File01Icon,
  FilterHorizontalIcon,
  LeftToRightListBulletIcon,
  MoreHorizontalCircle01Icon,
  RefreshCwIcon,
  SearchIcon,
  Tick02Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"

const users = [
  ["Roniolou Varquez", "ronilouvarquez@ckcm.edu.ph", "-", "Patient", "Active", "RV"],
  ["Dr. Ronilou M. Varquez, RN", "c2mfamilyclinicpharmacy@gmail.com", "kapatagan lanao del Norte", "Doctor", "Active", "RV"],
  ["Jane Lumnigkit", "daicyerijane.lumingkit@nmsc.edu.ph", "-", "Patient", "Active", "JL"],
  ["DIAICYRIE JANE LUMINGKIT", "diaicyriejane.lumingkit@nmsc.edu.ph", "-", "Patient", "Active", "DJ"],
  ["Charilyn Alipaopao", "charilynalipaopao82@gmail.com", "-", "Patient", "Active", "CA"],
  ["CRIS LYN REGIS", "delrosariocregis@gmail.com", "-", "Patient", "Active", "CR"],
  ["Disiri Jin Lumingkit", "daicyerijane.lumingkit@nmsc.edu.ph", "-", "Patient", "Inactive", "DL"],
  ["Ken Bedia", "kenbedia2006@gmail.com", "-", "Patient", "Active", "KB"],
  ["Lerma Pasco", "pasco lerma@gmail.com", "-", "Patient", "Active", "LP"],
  ["Cherry Ann Consigna", "cherryconsigna@ckcm.edu.ph", "-", "Patient", "Active", "CC"],
] as const

const columns = [
  { key: "name", label: "Name" },
  { key: "address", label: "Address" },
  { key: "role", label: "Role" },
  { key: "status", label: "Status" },
  { key: "apps", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

export default function Page() {
  const [search, setSearch] = React.useState("")
  const [newUserOpen, setNewUserOpen] = React.useState(false)
  const createUser = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = formData.get("institutional-email")?.toString().trim().toLowerCase() ?? ""
    const password = formData.get("password")?.toString() ?? ""
    const confirmPassword = formData.get("confirm-password")?.toString() ?? ""
    const role = formData.get("user-role")?.toString() ?? ""
    if (!email || !password || password !== confirmPassword || !role) return

    const accounts = JSON.parse(localStorage.getItem("ckcm-accounts") ?? "[]") as { email: string; password: string; role: string }[]
    const nextAccounts = accounts.filter((account) => account.email !== email)
    nextAccounts.push({ email, password, role })
    localStorage.setItem("ckcm-accounts", JSON.stringify(nextAccounts))
    setNewUserOpen(false)
  }
  const [filterStatus, setFilterStatus] = React.useState("All")
  const [showFilters, setShowFilters] = React.useState(false)
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("name")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [selectedUsers, setSelectedUsers] = React.useState<string[]>([])
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({
    name: true,
    address: true,
    role: true,
    status: true,
    apps: true,
  })

  const filteredUsers = users
    .filter((user) =>
      user.some((value) => value.toLowerCase().includes(search.toLowerCase()))
    )
    .filter((user) => filterStatus === "All" || user[4] === filterStatus)
    .sort((first, second) => {
      const indexes: Record<ColumnKey, number> = { name: 0, address: 2, role: 3, status: 4, apps: 0 }
      const result = first[indexes[sortKey]].localeCompare(second[indexes[sortKey]])
      return sortAscending ? result : -result
    })

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const toggleSort = (key: ColumnKey) => {
    if (key === "apps") return
    if (sortKey === key) {
      setSortAscending((ascending) => !ascending)
    } else {
      setSortKey(key)
      setSortAscending(true)
    }
  }

  const resetTable = () => {
    setSearch("")
    setFilterStatus("All")
    setSortKey("name")
    setSortAscending(true)
    setSelectedUsers([])
    setPage(1)
    setPageSize(10)
    setVisibleColumns({ name: true, address: true, role: true, status: true, apps: true })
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
        <SiteHeader title="Users" />
        <main className="flex min-h-0 flex-1 flex-col gap-6 bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
              <p className="mt-1 text-base text-muted-foreground">Manage user information and profiles.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="lg"><HugeiconsIcon icon={File01Icon} strokeWidth={2} />Bulk Import</Button>
              <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewUserOpen(true)}><HugeiconsIcon icon={Add01Icon} strokeWidth={2} />New</Button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative w-full max-w-xs">
                <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input aria-label="Search users" placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 pl-11 text-base" />
                <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border px-1.5 py-0.5 text-xs text-muted-foreground">cmd /</kbd>
              </div>
              <Button variant="outline" size="lg" onPress={() => setShowFilters((open) => !open)}><HugeiconsIcon icon={FilterHorizontalIcon} strokeWidth={2} />Filters</Button>
              {showFilters ? (
                <select aria-label="Filter by status" value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setPage(1) }} className="h-10 rounded-md border bg-background px-2 text-sm">
                  <option>All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              ) : null}
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Button variant="outline" size="lg" onPress={() => setShowColumns((open) => !open)}><HugeiconsIcon icon={LeftToRightListBulletIcon} strokeWidth={2} />Columns<HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} /></Button>
                {showColumns ? (
                  <div className="absolute right-0 top-10 z-20 grid w-40 gap-0.5 rounded-xl border bg-popover p-2 text-sm shadow-lg">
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
              <Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}><HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} /></Button>
            </div>
          </div>

          <div className="min-h-0 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[980px] text-sm">
              <thead className="bg-muted/70">
                <tr className="border-b">
                  <th className="w-8 px-2" scope="col"><span className="relative inline-flex size-4"><input aria-label="Select all users" type="checkbox" checked={visibleUsers.length > 0 && visibleUsers.every((user) => selectedUsers.includes(user[1]))} onChange={(event) => setSelectedUsers(event.target.checked ? visibleUsers.map((user) => user[1]) : [])} className="peer size-4 appearance-none rounded-sm border-2 border-zinc-600 bg-zinc-800 checked:border-zinc-500 checked:bg-zinc-500" /><HugeiconsIcon icon={Tick02Icon} strokeWidth={3} className="pointer-events-none absolute inset-0 hidden size-4 text-white peer-checked:block" /></span></th>
                  {columns.filter((column) => visibleColumns[column.key]).map((column) => (
                    <th key={column.key} scope="col" className="h-12 px-3 text-left font-medium">
                      <button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-2">
                        {column.label}
                        {column.key !== "apps" ? <HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="size-3.5 text-muted-foreground" /> : null}
                      </button>
                    </th>
                  ))}
                  <th className="w-12" scope="col" />
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map(([name, email, address, role, status, initials]) => (
                  <tr key={`${email}-${name}`} className="border-b transition-colors hover:bg-muted/50 last:border-0">
                    <td className="px-2 py-3 text-center"><HugeiconsIcon icon={DragDropVerticalIcon} strokeWidth={2} className="size-4 text-muted-foreground" /></td>
                    {visibleColumns.name ? <td className="px-3 py-3"><div className="flex items-center gap-3"><span className="relative inline-flex size-4"><input aria-label={`Select ${name}`} type="checkbox" checked={selectedUsers.includes(email)} onChange={(event) => setSelectedUsers((current) => event.target.checked ? [...current, email] : current.filter((value) => value !== email))} className="peer size-4 appearance-none rounded-sm border-2 border-zinc-600 bg-zinc-800 checked:border-zinc-500 checked:bg-zinc-500" /><HugeiconsIcon icon={Tick02Icon} strokeWidth={3} className="pointer-events-none absolute inset-0 hidden size-4 text-white peer-checked:block" /></span><Avatar size="sm"><AvatarFallback>{initials}</AvatarFallback></Avatar><div className="min-w-0"><div className="truncate font-medium">{name}</div><div className="truncate text-xs text-muted-foreground">{email}</div></div></div></td> : null}
                    {visibleColumns.address ? <td className="px-3 py-3 text-muted-foreground">{address}</td> : null}
                    {visibleColumns.role ? <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${role === "Doctor" ? "bg-muted text-foreground" : "bg-emerald-500 font-medium text-white"}`}>{role}</span></td> : null}
                    {visibleColumns.status ? <td className="px-3 py-3"><span className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs ${status === "Active" ? "border-emerald-500/40 text-emerald-400" : "border-slate-500/50 text-muted-foreground"}`}><span className={`size-1.5 rounded-full ${status === "Active" ? "bg-emerald-400" : "bg-slate-400"}`} />{status}</span></td> : null}
                    {visibleColumns.apps ? <td className="px-3 py-3 text-center text-muted-foreground">-</td> : null}
                    <td className="px-3 py-3"><Button variant="ghost" size="icon-sm" aria-label={`More actions for ${name}`}><HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center">
            <span>Showing {visibleUsers.length} of {filteredUsers.length} results</span>
            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }} className="h-8 rounded-md border bg-background px-2 text-foreground"><option value="10">10 / page</option><option value="20">20 / page</option><option value="50">50 / page</option></select>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" isDisabled={currentPage === 1} onPress={() => setPage((current) => Math.max(1, current - 1))}><HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />Previous</Button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <Button key={pageNumber} variant={pageNumber === currentPage ? "secondary" : "ghost"} size="icon-sm" onPress={() => setPage(pageNumber)}>{pageNumber}</Button>)}
                <Button variant="ghost" size="sm" isDisabled={currentPage === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))}>Next<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} /></Button>
              </div>
            </div>
          </div>
        </main>
        <Dialog isOpen={newUserOpen} onOpenChange={setNewUserOpen} className="w-[calc(100%-2rem)] !max-w-2xl max-h-[calc(200dvh-2rem)] overflow-y-auto sm:!max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create User</DialogTitle>
            <DialogDescription>Create the basic details for your User.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={createUser}>
            <section className="grid gap-2.5">
              <div>
                <h2 className="font-semibold">Account</h2>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="institutional-email">Institutional Email</Label>
                </div>
                <p className="text-xs text-muted-foreground">School or institution email address</p>
                <Input id="institutional-email" name="institutional-email" type="email" className="h-9" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-status">Status</Label>
                <p className="text-xs text-muted-foreground">User status within this institution</p>
                <select id="new-status" className="h-9 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                  <option>Select status</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="user-role">Role</Label>
                <select id="user-role" name="user-role" required className="h-9 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground">
                  <option value="">Select role</option>
                  <option value="admin">Admin</option>
                  <option value="teller">Teller</option>
                  <option value="registrar">Registrar</option>
                </select>
              </div>
            </section>
            <Separator />
            <section className="grid gap-2.5">
              <div>
                <h2 className="font-semibold">Identity</h2>
                <p className="mt-1 text-xs text-muted-foreground">The official name and school numbers that appear on records and IDs.</p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <div className="grid gap-1.5"><Label htmlFor="first-name">First Name <span className="text-destructive">*</span></Label><Input id="first-name" className="h-9" /></div>
                <div className="grid gap-1.5"><Label htmlFor="middle-name">Middle Name</Label><Input id="middle-name" className="h-9" /></div>
                <div className="grid gap-1.5"><Label htmlFor="last-name">Last Name <span className="text-destructive">*</span></Label><Input id="last-name" className="h-9" /></div>
              </div>
             
              <div className="grid gap-1.5">
                <Label htmlFor="address">Address <span className="text-destructive">*</span></Label>
                <Input id="address" placeholder="Enter full address" className="h-9" />
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="password">Password <span className="text-destructive">*</span></Label>
                  <Input id="password" name="password" type="password" placeholder="Enter password" className="h-9" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="confirm-password">Confirm Password <span className="text-destructive">*</span></Label>
                  <Input id="confirm-password" name="confirm-password" type="password" placeholder="Confirm password" className="h-9" />
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
               
              </div>
            </section>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="submit">Create User</Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
