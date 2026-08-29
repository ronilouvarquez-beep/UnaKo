"use client"

import { usePathname } from "next/navigation"

import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  DashboardSquare01Icon,
  Settings05Icon,
  StudentCardIcon,
  UnfoldMoreIcon,
  ViewIcon,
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
    url: "/dashboard/queuing-system/registrar",
    icon: <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />,
  },
  {
    title: "Registration",
    url: "/dashboard/queuing-system/registrar/registration",
    icon: <HugeiconsIcon icon={StudentCardIcon} strokeWidth={2} />,
  },
  {
    title: "Viewer",
    url: "/dashboard/queuing-system/registrar/viewer",
    icon: <HugeiconsIcon icon={ViewIcon} strokeWidth={2} />,
  },
]

const navSecondary = [
  {
    title: "Settings",
    url: "/dashboard/queuing-system/registrar/settings",
    icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
  },
]

const user = {
  name: "Registrar",
  email: "registrar@ckcm.edu.ph",
  avatar: "/avatars/shadcn.jpg",
}

export function RegistrarSidebar({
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
                    Registrar Office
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
              </DropdownMenu>
            </DropdownMenuTrigger>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    href={item.url}
                    tooltip={item.title}
                    isActive={
                      item.url === "/dashboard/queuing-system/registrar"
                        ? pathname === item.url
                        : pathname.startsWith(item.url)
                    }
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {navSecondary.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    href={item.url}
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                  >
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
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
