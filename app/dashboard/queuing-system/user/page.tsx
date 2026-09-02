"use client"

import * as React from "react"
import { toast } from "sonner"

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
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  initials,
  mapStoredRole,
  saveAccount,
  type LoginRole,
} from "@/lib/auth"
import type { DbRole, DbUser } from "@/lib/db-users"
import { HugeiconsIcon } from "@hugeicons/react"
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

const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "username", label: "Username" },
  { key: "actions", label: "Actions" },
] as const

type ColumnKey = (typeof columns)[number]["key"]

const roleClass: Record<LoginRole, string> = {
  admin: "bg-orange-500 font-medium text-black",
  teller: "bg-muted text-foreground",
  registrar: "bg-emerald-500 font-medium text-white",
}

function roleBadgeClass(role: string) {
  const mapped = mapStoredRole(role)
  if (mapped && roleClass[mapped]) return roleClass[mapped]
  return "bg-muted text-foreground"
}

export default function Page() {
  const [users, setUsers] = React.useState<DbUser[]>([])
  const [roles, setRoles] = React.useState<DbRole[]>([])
  const [saving, setSaving] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [newUserOpen, setNewUserOpen] = React.useState(false)
  const [filterRole, setFilterRole] = React.useState("All")
  const [showFilters, setShowFilters] = React.useState(false)
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<ColumnKey>("name")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({
    name: true,
    email: true,
    role: true,
    username: true,
    actions: true,
  })

  const refresh = React.useCallback(async () => {
    const response = await fetch("/api/users")
    const payload = await response.json()
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not load users from Supabase.")
      return
    }
    setUsers(Array.isArray(payload) ? payload : [])
  }, [])

  React.useEffect(() => {
    void refresh()
    void fetch("/api/roles")
      .then((response) => response.json())
      .then((payload) => {
        const nextRoles = Array.isArray(payload) ? payload : []
        setRoles(nextRoles)
      })
      .catch(() => {
        setRoles([
          { id: "admin", name: "Admin", slug: "admin", status: "active" },
          { id: "teller", name: "Teller", slug: "teller", status: "active" },
          { id: "registrar", name: "Registrar", slug: "registrar", status: "active" },
        ])
      })
  }, [refresh])

  const rows = users.map((user) => ({
    id: user.id,
    name: user.full_name?.trim() || user.username || user.email,
    email: user.email,
    role: user.role,
    username: user.username || "—",
  }))

  const filteredUsers = rows
    .filter((user) =>
      `${user.name} ${user.email} ${user.role} ${user.username}`.toLowerCase().includes(search.toLowerCase())
    )
    .filter((user) => filterRole === "All" || user.role === filterRole)
    .sort((first, second) => {
      if (sortKey === "actions") return 0
      const result = first[sortKey].localeCompare(second[sortKey])
      return sortAscending ? result : -result
    })

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)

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
    setFilterRole("All")
    setShowFilters(false)
    setSortKey("name")
    setSortAscending(true)
    setPage(1)
    setPageSize(10)
    setVisibleColumns({ name: true, email: true, role: true, username: true, actions: true })
  }

  const createUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = formData.get("institutional-email")?.toString().trim().toLowerCase() ?? ""
    const password = formData.get("password")?.toString() ?? ""
    const confirmPassword = formData.get("confirm-password")?.toString() ?? ""
    const role = formData.get("user-role")?.toString() ?? ""
    const firstName = formData.get("first-name")?.toString().trim() ?? ""
    const middleName = formData.get("middle-name")?.toString().trim() ?? ""
    const lastName = formData.get("last-name")?.toString().trim() ?? ""
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ")
    const loginRole = mapStoredRole(role)

    if (!email || !password || !fullName || !loginRole) {
      toast.error("Fill in name, email, password, and a stored role.")
      return
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.")
      return
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.")
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          role: loginRole,
          full_name: fullName,
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        toast.error(typeof payload.error === "string" ? payload.error : "Could not save user to Supabase.")
        return
      }

      saveAccount({ email, password, role: loginRole, name: fullName })
      await refresh()
      setNewUserOpen(false)
      toast.success(`${fullName} was saved as ${loginRole}.`)
    } catch {
      toast.error("Could not save user to Supabase.")
    } finally {
      setSaving(false)
    }
  }

  const deleteUser = async (id: string) => {
    const response = await fetch(`/api/users/${id}`, { method: "DELETE" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      toast.error(typeof payload.error === "string" ? payload.error : "Could not delete user.")
      return
    }
    await refresh()
    toast.success("User removed.")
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
              <p className="mt-1 text-base text-muted-foreground">
                Add users to Supabase Postgres. Their role is stored on the users table.
              </p>
            </div>
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400" onPress={() => setNewUserOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              New
            </Button>
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="relative w-full max-w-xs">
                <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search users"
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
                  aria-label="Filter by role"
                  value={filterRole}
                  onChange={(event) => {
                    setFilterRole(event.target.value)
                    setPage(1)
                  }}
                  className="h-10 rounded-md border bg-background px-2 text-sm"
                >
                  <option>All</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.slug}>
                      {role.name}
                    </option>
                  ))}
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
              <Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}>
                <HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} />
              </Button>
            </div>
          </div>

          <div className="min-h-0 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[720px] text-sm">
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
                {visibleUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-muted-foreground">
                      No users in the database yet.
                    </td>
                  </tr>
                ) : null}
                {visibleUsers.map((user) => (
                  <tr key={user.id} className="border-b transition-colors hover:bg-muted/50 last:border-0">
                    {visibleColumns.name ? (
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            <AvatarFallback>{initials(user.name)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{user.name}</div>
                            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
                          </div>
                        </div>
                      </td>
                    ) : null}
                    {visibleColumns.email ? <td className="px-3 py-3 text-muted-foreground">{user.email}</td> : null}
                    {visibleColumns.role ? (
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs capitalize ${roleBadgeClass(user.role)}`}>{user.role}</span>
                      </td>
                    ) : null}
                    {visibleColumns.username ? (
                      <td className="px-3 py-3 text-muted-foreground">{user.username}</td>
                    ) : null}
                    {visibleColumns.actions ? (
                      <td className="px-3 py-3">
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${user.name}`}>
                            <HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} />
                          </Button>
                          <DropdownMenu className="min-w-32" placement="bottom end">
                            <DropdownMenuItem variant="destructive" onAction={() => void deleteUser(user.id)}>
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
              Showing {visibleUsers.length} of {filteredUsers.length} results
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
          isOpen={newUserOpen}
          onOpenChange={setNewUserOpen}
          className="w-[calc(100%-2rem)] !max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto sm:!max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create User</DialogTitle>
            <DialogDescription>The selected role is saved to the users table in Postgres.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={createUser}>
            <section className="grid gap-2.5">
              <h2 className="font-semibold">Account</h2>
              <div className="grid gap-2">
                <Label htmlFor="institutional-email">Institutional Email</Label>
                <Input id="institutional-email" name="institutional-email" type="email" required className="h-9" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="user-role">Role</Label>
                <select id="user-role" name="user-role" required className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">Select role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.slug}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
            </section>
            <Separator />
            <section className="grid gap-2.5">
              <div>
                <h2 className="font-semibold">Identity</h2>
                <p className="mt-1 text-xs text-muted-foreground">This name appears in the dashboard after they sign in.</p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="first-name">First Name <span className="text-destructive">*</span></Label>
                  <Input id="first-name" name="first-name" required className="h-9" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="middle-name">Middle Name</Label>
                  <Input id="middle-name" name="middle-name" className="h-9" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="last-name">Last Name <span className="text-destructive">*</span></Label>
                  <Input id="last-name" name="last-name" required className="h-9" />
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="password">Password <span className="text-destructive">*</span></Label>
                  <Input id="password" name="password" type="password" required className="h-9" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="confirm-password">Confirm Password <span className="text-destructive">*</span></Label>
                  <Input id="confirm-password" name="confirm-password" type="password" required className="h-9" />
                </div>
              </div>
            </section>
            <div className="flex justify-end gap-2">
              <DialogClose variant="outline">Cancel</DialogClose>
              <Button type="submit" isDisabled={saving} className="bg-orange-500 text-black hover:bg-orange-400">
                {saving ? "Saving..." : "Create User"}
              </Button>
            </div>
          </form>
        </Dialog>
      </SidebarInset>
    </SidebarProvider>
  )
}
