import { NextResponse } from "next/server"

import { createSupabaseAdmin } from "@/lib/supabase"

function todayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function parseWindowNumber(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value
  const match = String(value ?? "").match(/(\d+)/)
  if (!match) return NaN
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : NaN
}

function nextTransactionNumber() {
  const stamp = Date.now().toString(36).toUpperCase()
  return `QT-${stamp}`
}

export async function GET() {
  try {
    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from("queue_transactions")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load queue transactions" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      transaction?: string
      transaction_type?: string
      transaction_number?: string
      window?: string | number
      window_number?: string | number
      status?: string
    }

    const transactionType = (body.transaction_type ?? body.transaction)?.trim() ?? ""
    const windowNumber = parseWindowNumber(body.window_number ?? body.window)
    const transactionNumber = body.transaction_number?.trim() || nextTransactionNumber()
    const requestedStatus = body.status?.trim().toLowerCase() || "waiting"
    const status =
      requestedStatus === "active" || requestedStatus === "waiting"
        ? "waiting"
        : requestedStatus === "inactive" || requestedStatus === "cancelled"
          ? "cancelled"
          : requestedStatus === "serving" || requestedStatus === "completed"
            ? requestedStatus
            : "waiting"

    if (!transactionType || !Number.isInteger(windowNumber)) {
      return NextResponse.json({ error: "Transaction and window are required." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const inserted = await supabase
      .from("queue_transactions")
      .insert({
        transaction_number: transactionNumber,
        transaction_type: transactionType,
        window_number: windowNumber,
        transaction_date: todayDate(),
        status,
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single()

    if (inserted.error) {
      return NextResponse.json({ error: inserted.error.message }, { status: 400 })
    }

    return NextResponse.json(inserted.data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create queue transaction" },
      { status: 500 }
    )
  }
}
