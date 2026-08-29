import { QueuingSidebar } from "@/components/queuing-sidebar"
import { QueuingDataTable } from "@/components/queuing-data-table"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import * as React from "react"
import { Add01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

const transactionColumns = [
  { key: "name", label: "Name" },
  { key: "queue", label: "Queue" },
  { key: "status", label: "Status" },
]

const transactions = [
  { name: "Payment Processing", queue: "Finance", status: "Active" },
  { name: "Document Request", queue: "Registrar", status: "Active" },
]

export default function Page() {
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
        <SiteHeader title="Transactions" />
        <main className="flex flex-1 flex-col gap-6 bg-background p-4 text-foreground sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
            <h1 className="text-3xl font-semibold tracking-tight">Transactions</h1>
            <p className="mt-1 text-base text-muted-foreground">Manage queue transactions.</p>
            </div>
            <Button size="lg" className="bg-orange-500 text-black hover:bg-orange-400"><HugeiconsIcon icon={Add01Icon} strokeWidth={2} />New</Button>
          </div>
          <QueuingDataTable columns={transactionColumns} rows={transactions} searchLabel="Search transactions" />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
