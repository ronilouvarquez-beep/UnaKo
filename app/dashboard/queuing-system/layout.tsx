"use client"

import { usePathname } from "next/navigation"
import { RoleGate } from "@/components/role-gate"

export default function QueuingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname.includes("/registrar") || pathname.includes("/teller")) {
    return children
  }
  return <RoleGate allow={["admin"]}>{children}</RoleGate>
}
