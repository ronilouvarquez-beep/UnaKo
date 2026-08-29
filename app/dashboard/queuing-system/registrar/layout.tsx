"use client"

import { RoleGate } from "@/components/role-gate"

export default function RegistrarLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["registrar", "admin"]}>{children}</RoleGate>
}
