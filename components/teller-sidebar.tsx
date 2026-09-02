"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  DashboardSquare01Icon,
  File01Icon,
  HelpCircleIcon,
  Analytics01Icon,
  Settings05Icon,
  UserGroupIcon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons"
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navMain = [
  {
    title: "Dashboard",
    url: "/dashboard/queuing-system/teller",
    icon: <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />,
  },
  {
    title: "Queue Management",
    url: "/dashboard/queuing-system/teller/queue-management",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "Transactions",
    url: "/dashboard/queuing-system/teller/transactions",
    icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
  },
  {
    title: "Viewer",
    url: "/dashboard/queuing-system/teller/viewer",
    icon: <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />,
  },
  {
    title: "Customer",
    url: "#",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "Reports",
    url: "#",
    icon: <HugeiconsIcon icon={Analytics01Icon} strokeWidth={2} />,
  },
]

const navSecondary = [
  {
    title: "Settings",
    url: "#",
    icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
  },
  {
    title: "Get Help",
    url: "#",
    icon: <HugeiconsIcon icon={HelpCircleIcon} strokeWidth={2} />,
  },
]

export function TellerSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenuTrigger>
              <SidebarMenuButton size="lg" className="aria-expanded:bg-muted">
                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-white">
                  <img
                    src="/ckcm.jpg"
                    alt="Christ the King College de Maranding, Inc."
                    className="size-8 object-cover"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">
                    Christ the King College de Maranding, Inc.
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Living Christ Values; Achieving Excellence
                  </span>
                </div>
                <HugeiconsIcon
                  icon={UnfoldMoreIcon}
                  strokeWidth={2}
                  className="ml-auto size-4"
                />
              </SidebarMenuButton>
              <DropdownMenu className="min-w-56" placement="bottom start">
                <DropdownMenuLabel>Office</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem href="/dashboard">Finance Office</DropdownMenuItem>
                <DropdownMenuItem href="/dashboard/queuing-system">
                  Queuing System
                </DropdownMenuItem>
              </DropdownMenu>
            </DropdownMenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain.slice(0, 2)} />
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Transactions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.slice(2, 5).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton href={item.url} tooltip={item.title}>
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Library</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.slice(5).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton href={item.url} tooltip={item.title}>
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
