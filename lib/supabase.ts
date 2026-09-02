import { createClient, type SupabaseClient } from "@supabase/supabase-js"

function supabaseUrlFromDatabaseUrl(databaseUrl: string | undefined) {
  if (!databaseUrl) return undefined
  try {
    const parsed = new URL(databaseUrl)
    const userRef = parsed.username.includes(".") ? parsed.username.split(".")[1] : undefined
    if (userRef) return `https://${userRef}.supabase.co`
    const hostMatch = parsed.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/i)
    if (hostMatch?.[1]) return `https://${hostMatch[1]}.supabase.co`
  } catch {
    return undefined
  }
  return undefined
}

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || supabaseUrlFromDatabaseUrl(process.env.DATABASE_URL)
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY")
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

export function createSupabaseAdmin(): SupabaseClient {
  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL")
  }

  if (supabaseServiceRoleKey) {
    return createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }

  return createSupabaseClient()
}
