import { NextResponse } from "next/server"

import { nextRegistrationNumber, type DbQueueRegistration } from "@/lib/db-queue-registrations"
import { createSupabaseAdmin } from "@/lib/supabase"

function todayDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function parseWindowNumber(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value
  const match = String(value ?? "").match(/(\d+)/)
  if (!match) return NaN
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : NaN
}

function normalizeStatus(value: unknown) {
  const requestedStatus = String(value ?? "").trim().toLowerCase() || "waiting"
  if (requestedStatus === "active" || requestedStatus === "waiting") return "waiting"
  if (requestedStatus === "serving") return "serving"
  if (requestedStatus === "completed") return "completed"
  if (requestedStatus === "inactive" || requestedStatus === "cancelled") return "cancelled"
  return "waiting"
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const windowNumbers = searchParams
      .get("window_number")
      ?.split(",")
      .map((value) => parseWindowNumber(value.trim()))
      .filter((value) => Number.isInteger(value))

    const supabase = createSupabaseAdmin()
    let query = supabase.from("queue_registrations").select("*").order("registered_at", { ascending: true })
    if (windowNumbers && windowNumbers.length === 1) {
      query = query.eq("window_number", windowNumbers[0])
    } else if (windowNumbers && windowNumbers.length > 1) {
      query = query.in("window_number", windowNumbers)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data ?? [])
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load queue registrations" },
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
      queue_number?: string
      window?: string | number
      window_number?: string | number
      status?: string
      registration_date?: string
      registered_at?: string
    }

    const transactionType = (body.transaction_type ?? body.transaction)?.trim() ?? ""
    const windowNumber = parseWindowNumber(body.window_number ?? body.window)
    const status = normalizeStatus(body.status)
    const registeredAt = body.registered_at?.trim() || new Date().toISOString()
    const registeredDate = new Date(registeredAt)
    const registrationDate =
      body.registration_date?.trim() ||
      todayDate(Number.isNaN(registeredDate.getTime()) ? new Date() : registeredDate)

    if (!transactionType || !Number.isInteger(windowNumber)) {
      return NextResponse.json({ error: "Transaction and window are required." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const existing = await supabase.from("queue_registrations").select("transaction_number, window_number")
    if (existing.error) {
      return NextResponse.json({ error: existing.error.message }, { status: 500 })
    }

    const transactionNumber =
      (body.transaction_number ?? body.queue_number)?.trim() ||
      nextRegistrationNumber((existing.data ?? []) as DbQueueRegistration[], windowNumber)

    const inserted = await supabase
      .from("queue_registrations")
      .insert({
        transaction_number: transactionNumber,
        transaction_type: transactionType,
        window_number: windowNumber,
        registration_date: registrationDate,
        status,
        registered_at: registeredAt,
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
      { error: error instanceof Error ? error.message : "Failed to create queue registration" },
      { status: 500 }
    )
  }
}
