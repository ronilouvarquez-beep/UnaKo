export type DbRole = {
  id: string
  name: string
  slug: string
  status: string
}

export type DbUser = {
  id: string
  email: string
  username: string | null
  full_name: string | null
  role: string
  created_at: string
}

export function usernameFromEmail(email: string) {
  return email.split("@")[0]?.replace(/[^a-zA-Z0-9._-]/g, "") || "user"
}
