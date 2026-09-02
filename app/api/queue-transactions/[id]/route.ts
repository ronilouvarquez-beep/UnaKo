import { NextResponse } from "next/server"

import { createSupabaseAdmin } from "@/lib/supabase"

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: "Missing queue transaction id." }, { status: 400 })
    }

    const supabase = createSupabaseAdmin()
    const { error } = await supabase.from("queue_transactions").delete().eq("id", id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete queue transaction" },
      { status: 500 }
    )
  }
}
