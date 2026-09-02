import { NextResponse } from "next/server"

import { createSupabaseAdmin } from "@/lib/supabase"

function normalizeStatus(value: unknown) {
  const requestedStatus = String(value ?? "").trim().toLowerCase()
  if (requestedStatus === "active" || requestedStatus === "waiting") return "waiting"
  if (requestedStatus === "serving") return "serving"
  if (requestedStatus === "completed") return "completed"
  if (requestedStatus === "inactive" || requestedStatus === "cancelled") return "cancelled"
  return null
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: "Missing queue registration id." }, { status: 400 })
    }

    const body = (await request.json()) as { status?: string }
    const status = normalizeStatus(body.status)
    if (!status) {
      return NextResponse.json({ error: "A valid status is required." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const now = new Date().toISOString()
    const current = await supabase
      .from("queue_registrations")
      .select("id, window_number")
      .eq("id", id)
      .single()

    if (current.error || !current.data) {
      return NextResponse.json({ error: current.error?.message ?? "Registration not found." }, { status: 404 })
    }

    if (status === "serving" && current.data.window_number != null) {
      const completedOthers = await supabase
        .from("queue_registrations")
        .update({
          status: "completed",
          completed_at: now,
          updated_at: now,
        })
        .eq("window_number", current.data.window_number)
        .eq("status", "serving")
        .neq("id", id)

      if (completedOthers.error) {
        return NextResponse.json({ error: completedOthers.error.message }, { status: 400 })
      }
    }

    const updates: Record<string, string> = {
      status,
      updated_at: now,
    }
    if (status === "serving") updates.called_at = now
    if (status === "completed" || status === "cancelled") updates.completed_at = now

    const updated = await supabase.from("queue_registrations").update(updates).eq("id", id).select("*").single()
    if (updated.error) {
      return NextResponse.json({ error: updated.error.message }, { status: 400 })
    }

    return NextResponse.json(updated.data)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update queue registration" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: "Missing queue registration id." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const { error } = await supabase.from("queue_registrations").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete queue registration" },
      { status: 500 }
    )
  }
}
