"use client"

import { RegistrarSidebar } from "@/components/registrar-sidebar"
import { RegistrarViewScreen } from "@/components/registrar-view-screen"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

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
      <RegistrarSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Viewer" />
        <RegistrarViewScreen
          title="Viewer"
          description="Live display of registrar windows and waiting numbers."
        />
      </SidebarInset>
    </SidebarProvider>
  )
}
