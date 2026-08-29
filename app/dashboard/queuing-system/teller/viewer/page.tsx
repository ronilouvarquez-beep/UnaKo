"use client"

import { TellerSidebar } from "@/components/teller-sidebar"
import { RegistrarViewScreen } from "@/components/registrar-view-screen"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { CSSProperties } from "react"

export default function Page() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as CSSProperties
      }
    >
      <TellerSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Viewer" />
        <RegistrarViewScreen
          office="teller"
          title="Viewer"
          description="Live display of teller windows and waiting numbers."
        />
      </SidebarInset>
    </SidebarProvider>
  )
}
