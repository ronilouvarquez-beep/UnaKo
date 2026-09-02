import { NextResponse } from "next/server"

import { createSupabaseAdmin } from "@/lib/supabase"

function todayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function weekdayName(date = new Date()) {
  return date.toLocaleDateString("en-US", { weekday: "long" })
}

async function resolveUserId(
  supabase: ReturnType<typeof createSupabaseAdmin>,
  userId?: string | null,
  email?: string | null
) {
  if (userId) {
    const byId = await supabase.from("users").select("id").eq("id", userId).maybeSingle()
    if (byId.data?.id) return byId.data.id
  }

  if (email) {
    const byEmail = await supabase
      .from("users")
      .select("id")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle()
    if (byEmail.data?.id) return byEmail.data.id
  }

  return null
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const requestedUserId = searchParams.get("user_id")?.trim() || ""
    const requestedEmail = searchParams.get("email")?.trim().toLowerCase() || ""
    const supabase = createSupabaseAdmin()
    const userId =
      requestedUserId || requestedEmail
        ? await resolveUserId(supabase, requestedUserId, requestedEmail)
        : null

    if ((requestedUserId || requestedEmail) && !userId) {
      return NextResponse.json([])
    }

    let query = supabase.from("transactions").select("*").order("created_at", { ascending: false })
    if (userId) query = query.eq("user_id", userId)

    const { data, error } = await query
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load transactions" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string
      transaction_number?: string
      window_number?: number
      slots?: number
      status?: string
      user_id?: string
      email?: string
    }

    const transactionNumber = (body.transaction_number ?? body.name)?.trim() ?? ""
    const windowNumber = Number(body.window_number)
    const requestedSlots = Number(body.slots)
    const slots = Number.isInteger(requestedSlots) && requestedSlots >= 1 ? requestedSlots : 40
    const requestedStatus = body.status?.trim().toLowerCase() || "waiting"
    const status =
      requestedStatus === "active" || requestedStatus === "waiting"
        ? "waiting"
        : requestedStatus === "inactive" || requestedStatus === "cancelled"
          ? "cancelled"
          : requestedStatus === "serving" || requestedStatus === "completed"
            ? requestedStatus
            : "waiting"

    if (!transactionNumber || !Number.isInteger(windowNumber) || windowNumber < 1) {
      return NextResponse.json(
        { error: "Transaction and window are required." },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()
    const userId = await resolveUserId(supabase, body.user_id?.trim() || "", body.email?.trim() || "")
    if (!userId) {
      return NextResponse.json(
        { error: "Sign in with a teller account before creating a transaction." },
        { status: 401 }
      )
    }

    const inserted = await supabase
      .from("transactions")
      .insert({
        transaction_number: transactionNumber,
        window_number: windowNumber,
        transaction_date: todayDate(),
        transaction_day: weekdayName(),
        used_today: 0,
        remaining_today: slots,
        status,
        user_id: userId,
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single()

    if (inserted.error) {
      const missingUserId =
        inserted.error.message.toLowerCase().includes("user_id") &&
        inserted.error.message.toLowerCase().includes("column")
      return NextResponse.json(
        {
          error: missingUserId
            ? "Add a user_id column on transactions, then try again."
            : inserted.error.message,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(inserted.data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create transaction" },
      { status: 500 }
    )
  }
}
