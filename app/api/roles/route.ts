import { NextResponse } from "next/server"

import { mapStoredRole, type LoginRole } from "@/lib/auth"
import { createSupabaseClient } from "@/lib/supabase"

const fallbackRoles: Array<{ id: string; name: string; slug: LoginRole; status: string }> = [
  { id: "admin", name: "Admin", slug: "admin", status: "active" },
  { id: "teller", name: "Teller", slug: "teller", status: "active" },
  { id: "registrar", name: "Registrar", slug: "registrar", status: "active" },
]

export async function GET() {
  try {
    const supabase = createSupabaseClient()
    const { data, error } = await supabase
      .from("roles")
      .select("id, name, slug, status")
      .eq("status", "active")
      .order("name")

    if (error) {
      return NextResponse.json(fallbackRoles)
    }

    const mapped = (data ?? [])
      .map((role) => {
        const slug = mapStoredRole(role.slug) ?? mapStoredRole(role.name)
        if (!slug) return null
        return {
          id: role.id,
          name: role.name,
          slug,
          status: role.status,
        }
      })
      .filter((role): role is NonNullable<typeof role> => Boolean(role))

    const bySlug = new Map(mapped.map((role) => [role.slug, role]))
    for (const role of fallbackRoles) {
      if (!bySlug.has(role.slug)) bySlug.set(role.slug, role)
    }

    return NextResponse.json([...bySlug.values()])
  } catch {
    return NextResponse.json(fallbackRoles)
  }
}
