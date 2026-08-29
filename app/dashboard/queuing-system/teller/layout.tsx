"use client"

import { RoleGate } from "@/components/role-gate"

export default function TellerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["teller", "admin"]}>{children}</RoleGate>
}
