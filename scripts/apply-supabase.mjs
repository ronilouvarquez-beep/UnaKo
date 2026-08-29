import fs from "node:fs"
import path from "node:path"
import postgres from "postgres"

const url = process.env.DATABASE_URL

if (!url) {
  console.error("Missing DATABASE_URL. Add it to .env from Supabase → Settings → Database.")
  process.exit(1)
}

const root = path.resolve(import.meta.dirname, "..")
const schema = fs.readFileSync(path.join(root, "supabase/schema.sql"), "utf8")
const seed = fs.readFileSync(path.join(root, "supabase/seed.sql"), "utf8")
const sql = postgres(url, { ssl: "require", max: 1 })

try {
  await sql.unsafe(schema)
  await sql.unsafe(seed)
  console.log("UnaKo schema and seed applied to Supabase Postgres.")
} finally {
  await sql.end()
}
