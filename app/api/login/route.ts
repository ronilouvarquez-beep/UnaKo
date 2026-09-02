import { NextResponse } from "next/server"

import { mapStoredRole } from "@/lib/auth"
import { createSupabaseAdmin } from "@/lib/supabase"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string }
    const email = body.email?.trim().toLowerCase() ?? ""
    const password = body.password ?? ""

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from("users")
      .select("id, email, full_name, username, role, password")
      .eq("email", email)
      .maybeSingle()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!data || data.password !== password) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
    }

    const role = mapStoredRole(data.role)
    if (!role) {
      return NextResponse.json({ error: "This account role cannot sign in." }, { status: 403 })
    }

    const session = {
      id: data.id,
      email: data.email,
      name: data.full_name?.trim() || data.username || data.email,
      role,
    }

    return NextResponse.json(session)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Login failed" },
      { status: 500 }
    )
  }
}
