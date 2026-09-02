import { NextResponse } from "next/server"

import { transactionName } from "@/lib/db-transactions"
import { createSupabaseAdmin } from "@/lib/supabase"

function parseWindowNumber(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value
  const match = String(value ?? "").match(/(\d+)/)
  if (!match) return NaN
  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : NaN
}

export async function GET() {
  try {
    const supabase = createSupabaseAdmin()
    const { data, error } = await supabase
      .from("queue_calls")
      .select("*")
      .order("called_at", { ascending: false })
      .limit(30)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const calls = data ?? []
    const planIds = [...new Set(calls.map((call) => String(call.transaction_id ?? "")).filter(Boolean))]
    const plans = planIds.length
      ? await supabase.from("transactions").select("id, transaction_number").in("id", planIds)
      : { data: [], error: null }

    const names = new Map(
      (plans.data ?? []).map((plan) => [String(plan.id), transactionName(plan)])
    )

    return NextResponse.json(
      calls.map((call) => ({
        ...call,
        transaction_type: names.get(String(call.transaction_id)) ?? call.transaction_number,
      }))
    )
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load queue calls" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      transaction_id?: string
      transaction_number?: string
      queue_number?: string
      window_number?: string | number
      transaction_type?: string
    }

    const transactionId = body.transaction_id?.trim() ?? ""
    const transactionNumber = (body.transaction_number ?? body.queue_number)?.trim() ?? ""
    const windowNumber = parseWindowNumber(body.window_number)

    if (!transactionId || !transactionNumber || !Number.isInteger(windowNumber)) {
      return NextResponse.json(
        { error: "Transaction, queue number, and window are required." },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdmin()
    const inserted = await supabase
      .from("queue_calls")
      .insert({
        transaction_id: transactionId,
        transaction_number: transactionNumber,
        window_number: windowNumber,
        status: "called",
        called_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("*")
      .single()

    if (inserted.error) {
      return NextResponse.json({ error: inserted.error.message }, { status: 400 })
    }

    return NextResponse.json(
      {
        ...inserted.data,
        transaction_type: body.transaction_type?.trim() || inserted.data.transaction_number,
      },
      { status: 201 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save queue call" },
      { status: 500 }
    )
  }
}
