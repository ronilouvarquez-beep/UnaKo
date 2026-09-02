export type LoginRole = "admin" | "teller" | "registrar"

export type Account = {
  email: string
  password: string
  role: LoginRole
  name: string
}

export type Session = {
  id?: string
  email: string
  name: string
  role: LoginRole
}

export const SESSION_KEY = "unako-session"
export const ACCOUNTS_KEY = "ckcm-accounts"

export const DEMO_ACCOUNTS: Account[] = [
  { email: "admin@ckcm.edu.ph", password: "admin123", role: "admin", name: "Administrator" },
  { email: "teller@ckcm.edu.ph", password: "password123", role: "teller", name: "Teller" },
  { email: "registrar@ckcm.edu.ph", password: "registrar123", role: "registrar", name: "Registrar" },
]

export const ROLE_HOME: Record<LoginRole, string> = {
  admin: "/dashboard/queuing-system",
  teller: "/dashboard/queuing-system/teller",
  registrar: "/dashboard/queuing-system/registrar",
}

export function isLoginRole(value: string): value is LoginRole {
  return value === "admin" || value === "teller" || value === "registrar"
}

export function mapStoredRole(value: string): LoginRole | null {
  const normalized = value.trim().toLowerCase()
  if (normalized === "admin" || normalized === "administrator") return "admin"
  if (normalized === "teller") return "teller"
  if (normalized === "registrar") return "registrar"
  return null
}

export function getStoredAccounts(): Account[] {
  if (typeof window === "undefined") return []
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]") as Array<Partial<Account>>
    return parsed
      .filter((account) => account.email && account.password && account.role && isLoginRole(account.role))
      .map((account) => ({
        email: account.email!.toLowerCase(),
        password: account.password!,
        role: account.role as LoginRole,
        name: account.name?.trim() || account.email!.split("@")[0],
      }))
  } catch {
    return []
  }
}

export function getAllAccounts(): Account[] {
  const stored = getStoredAccounts()
  const storedEmails = new Set(stored.map((account) => account.email))
  return [...DEMO_ACCOUNTS.filter((account) => !storedEmails.has(account.email)), ...stored]
}

export function saveAccount(account: Account) {
  const stored = getStoredAccounts().filter((item) => item.email !== account.email)
  stored.push({ ...account, email: account.email.toLowerCase() })
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(stored))
}

export function removeAccount(email: string) {
  const next = getStoredAccounts().filter((account) => account.email !== email.toLowerCase())
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next))
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null
  try {
    const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null") as Session | null
    if (!parsed?.email || !parsed.role || !isLoginRole(parsed.role)) return null
    return parsed
  } catch {
    return null
  }
}

export function setSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  localStorage.setItem("ckcm-role", session.role)
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem("ckcm-role")
}

export function authenticate(email: string, password: string): Session | null {
  const account = getAllAccounts().find(
    (item) => item.email === email.trim().toLowerCase() && item.password === password
  )
  if (!account) return null
  const session: Session = { email: account.email, name: account.name, role: account.role }
  setSession(session)
  return session
}

export function isDemoEmail(email: string) {
  return DEMO_ACCOUNTS.some((account) => account.email === email.toLowerCase())
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
