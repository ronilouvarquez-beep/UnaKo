import { NextResponse } from "next/server"

import { mapStoredRole } from "@/lib/auth"
import { usernameFromEmail } from "@/lib/db-users"
import { createSupabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from("users")
      .select("id, email, username, full_name, role, created_at")
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load users" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string
      password?: string
      role?: string
      full_name?: string
      username?: string
    }

    const email = body.email?.trim().toLowerCase() ?? ""
    const password = body.password ?? ""
    const role = body.role?.trim().toLowerCase() ?? ""
    const fullName = body.full_name?.trim() ?? ""
    const username = body.username?.trim() || usernameFromEmail(email)

    if (!email || !password || !role || !fullName) {
      return NextResponse.json(
        { error: "Name, email, password, and role are required." },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 })
    }

    if (!mapStoredRole(role)) {
      return NextResponse.json(
        { error: "Role must be admin, teller, or registrar." },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from("users")
      .insert({
        email,
        username,
        full_name: fullName,
        password,
        role: mapStoredRole(role),
        updated_at: new Date().toISOString(),
      })
      .select("id, email, username, full_name, role, created_at")
      .single()

    if (error) {
      const message =
        error.code === "23505"
          ? "That email or username is already in use."
          : error.message
      return NextResponse.json({ error: message }, { status: 400 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create user" },
      { status: 500 }
    )
  }
}
