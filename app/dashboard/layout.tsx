"use client"

import type { ReactNode } from "react"
import { RoleGate } from "@/components/role-gate"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <RoleGate allow={["admin", "teller", "registrar"]}>{children}</RoleGate>
}
