"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ArrowLeft01Icon, ArrowRight01Icon, ArrowUpDownIcon, Delete02Icon, LeftToRightListBulletIcon, MoreHorizontalCircle01Icon, PencilEdit01Icon, RefreshCwIcon, SearchIcon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

type TableRow = Record<string, string>

type TableColumn = {
  key: string
  label: string
}

export function QueuingDataTable({ columns, rows, searchLabel }: { columns: TableColumn[]; rows: TableRow[]; searchLabel: string }) {
  const [search, setSearch] = React.useState("")
  const [showColumns, setShowColumns] = React.useState(false)
  const [sortKey, setSortKey] = React.useState(columns[0]?.key ?? "")
  const [sortAscending, setSortAscending] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [visibleColumns, setVisibleColumns] = React.useState<Record<string, boolean>>(() => Object.fromEntries(columns.map((column) => [column.key, true])))

  const filteredRows = rows
    .filter((row) => Object.values(row).some((value) => value.toLowerCase().includes(search.toLowerCase())))
    .sort((first, second) => {
      const result = (first[sortKey] ?? "").localeCompare(second[sortKey] ?? "")
      return sortAscending ? result : -result
    })
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortAscending((ascending) => !ascending)
    else { setSortKey(key); setSortAscending(true) }
  }
  const resetTable = () => {
    setSearch(""); setShowColumns(false); setSortKey(columns[0]?.key ?? ""); setSortAscending(true); setPage(1); setPageSize(10)
    setVisibleColumns(Object.fromEntries(columns.map((column) => [column.key, true])))
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-xs">
          <HugeiconsIcon icon={SearchIcon} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label={searchLabel} placeholder="Search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} className="h-10 pl-11 text-base" />
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Button variant="outline" size="lg" onPress={() => setShowColumns((open) => !open)}><HugeiconsIcon icon={LeftToRightListBulletIcon} strokeWidth={2} />Columns<HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} /></Button>
            {showColumns ? <div className="absolute right-0 top-10 z-20 grid w-44 gap-0.5 rounded-xl border bg-popover p-2 text-sm shadow-lg">{columns.map((column) => <button key={column.key} type="button" onClick={() => setVisibleColumns((current) => ({ ...current, [column.key]: !current[column.key] }))} className="flex h-9 items-center justify-between rounded-md px-2 text-left hover:bg-muted">{column.label}{visibleColumns[column.key] ? <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} className="size-4" /> : null}</button>)}</div> : null}
          </div>
          <Button variant="outline" size="icon-lg" aria-label="Reset table" onPress={resetTable}><HugeiconsIcon icon={RefreshCwIcon} strokeWidth={2} /></Button>
        </div>
      </div>
      <div className="min-h-0 w-full max-w-full flex-1 overflow-hidden rounded-lg border">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-muted/70"><tr className="border-b">{columns.filter((column) => visibleColumns[column.key]).map((column) => <th key={column.key} className="h-12 px-3 text-left font-medium"><button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-2">{column.label}<HugeiconsIcon icon={ArrowUpDownIcon} strokeWidth={2} className="size-3.5 text-muted-foreground" /></button></th>)}<th className="w-12 px-3" aria-label="Actions" /></tr></thead>
          <tbody>{visibleRows.map((row, index) => <tr key={`${row[columns[0]?.key ?? "name"]}-${index}`} className="border-b last:border-0">{columns.filter((column) => visibleColumns[column.key]).map((column) => <td key={column.key} className="truncate px-3 py-3">{row[column.key]}</td>)}<td className="px-3 py-3"><DropdownMenuTrigger><Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row[columns[0]?.key ?? "name"]}`}><HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} /></Button><DropdownMenu className="min-w-32" placement="bottom end"><DropdownMenuItem><HugeiconsIcon icon={PencilEdit01Icon} strokeWidth={2} />Edit</DropdownMenuItem><DropdownMenuItem variant="destructive"><HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />Delete</DropdownMenuItem></DropdownMenu></DropdownMenuTrigger></td></tr>)}</tbody>
        </table>
      </div>
      <div className="flex flex-col justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center"><span>Showing {visibleRows.length} of {filteredRows.length} results</span><div className="flex items-center justify-between gap-5 sm:justify-end"><select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }} className="h-8 rounded-md border bg-background px-2 text-foreground"><option value="10">10 / page</option><option value="20">20 / page</option><option value="50">50 / page</option></select><div className="flex items-center gap-1"><Button variant="ghost" size="sm" isDisabled={currentPage === 1} onPress={() => setPage((current) => Math.max(1, current - 1))}><HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />Previous</Button><Button variant="ghost" size="sm" isDisabled={currentPage === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))}>Next<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} /></Button></div></div></div>
    </div>
  )
}
