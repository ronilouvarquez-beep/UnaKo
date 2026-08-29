"use client"

import { useRouter } from "next/navigation"
import { useTheme } from "@/components/theme-provider"
import { useSession } from "@/hooks/use-session"
import { clearSession, initials } from "@/lib/auth"

import { ThemeCustomizer, useThemeCustomizer } from "@/components/theme-customizer"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Logout01Icon,
  Notification03Icon,
  UserCircle02Icon,
} from "@hugeicons/core-free-icons"

function NotificationsMenu() {
  return (
    <DropdownMenuTrigger>
      <Button variant="ghost" size="icon" aria-label="Notifications">
        <HugeiconsIcon icon={Notification03Icon} strokeWidth={2} />
      </Button>
      <DropdownMenu className="min-w-64" placement="bottom end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">Welcome back</span>
            <span className="text-xs text-muted-foreground">
              Your dashboard is ready.
            </span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">Report exported</span>
            <span className="text-xs text-muted-foreground">
              Monthly analytics are available.
            </span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>View all notifications</DropdownMenuItem>
      </DropdownMenu>
    </DropdownMenuTrigger>
  )
}

function ModeToggle() {
  const { resolvedTheme } = useTheme()
  const { toggleMode } = useThemeCustomizer()

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onPress={() => toggleMode(resolvedTheme)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
        <path d="M12 3l0 18" />
        <path d="M12 9l4.65 -4.65" />
        <path d="M12 14.3l7.37 -7.37" />
        <path d="M12 19.6l8.85 -8.85" />
      </svg>
    </Button>
  )
}

function HeaderUser() {
  const router = useRouter()
  const session = useSession()
  const name = session?.name ?? "Guest"
  const email = session?.email ?? ""
  const userInitials = initials(name) || "U"

  const logout = () => {
    clearSession()
    router.replace("/login")
  }

  return (
    <DropdownMenuTrigger>
      <Button
        variant="ghost"
        size="icon"
        aria-label="User menu"
        className="rounded-full"
      >
        <Avatar size="sm">
          <AvatarFallback className="text-[11px] font-medium">
            {userInitials}
          </AvatarFallback>
        </Avatar>
      </Button>
      <DropdownMenu className="min-w-56" placement="bottom end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar>
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {email}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <HugeiconsIcon icon={UserCircle02Icon} strokeWidth={2} />
            Account
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onAction={logout}>
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
          Log out
        </DropdownMenuItem>
      </DropdownMenu>
    </DropdownMenuTrigger>
  )
}

export function DashboardHeaderActions() {
  return (
    <div className="ml-auto flex items-center gap-1">
      <NotificationsMenu />
      <ThemeCustomizer />
      <ModeToggle />
      <HeaderUser />
    </div>
  )
}
