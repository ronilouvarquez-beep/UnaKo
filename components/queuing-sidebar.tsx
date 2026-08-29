"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { NavMain } from "@/components/nav-main"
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
  HelpCircleIcon,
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
    title: "Queue Dashboard",
    url: "/dashboard/queuing-system",
    icon: <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />,
  },
  {
    title: "Manage Queues",
    url: "#",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "User",
    url: "/dashboard/queuing-system/user",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "Employee",
    url: "/dashboard/queuing-system/employee",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "Designation",
    url: "/dashboard/queuing-system/designation",
    icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
  },
  {
    title: "Teller",
    url: "/dashboard/queuing-system/teller",
    icon: <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />,
  },
  {
    title: "Transactions",
    url: "/dashboard/queuing-system/transactions",
    icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
  },
]

const navSecondary = [
  {
    title: "Settings",
    url: "/dashboard/queuing-system/settings",
    icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
  },
  {
    title: "Roles",
    url: "/dashboard/queuing-system/roles",
    icon: <HugeiconsIcon icon={HelpCircleIcon} strokeWidth={2} />,
  },
]

export function QueuingSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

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
                  <span className="truncate text-xs text-muted-foreground">
                    Queuing System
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
                <DropdownMenuItem href="/dashboard/queuing-system/registrar">
                  Registrar Office
                </DropdownMenuItem>
                <DropdownMenuItem href="/dashboard/queuing-system/teller/transactions">
                  Teller
                </DropdownMenuItem>
              </DropdownMenu>
            </DropdownMenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain.slice(0, 2)} />
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Directory</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.slice(2, 5).map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    href={item.url}
                    tooltip={item.title}
                    isActive={item.url === pathname}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Transactions</SidebarGroupLabel>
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
        <SidebarGroup className="mt-auto group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>Settings</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navSecondary.map((item) => (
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
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}