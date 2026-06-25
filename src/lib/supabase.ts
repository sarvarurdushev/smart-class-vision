import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// `isDemoMode` is still exported because several UI components import it.
// With real credentials present it evaluates to `false`, so all data access
// goes through the live Supabase project.
export const isDemoMode =
  !supabaseUrl ||
  supabaseUrl === "https://your-project-ref.supabase.co"

if (isDemoMode) {
  console.warn(
    "[SmartClass Vision] VITE_SUPABASE_URL is not set — " +
      "create a .env file from .env.example to connect your Supabase project.",
  )
}

if (!supabaseAnonKey) {
  console.warn("[SmartClass Vision] VITE_SUPABASE_ANON_KEY is not set.")
}

export const supabase = createClient<Database>(
  supabaseUrl ?? "https://placeholder.supabase.co",
  supabaseAnonKey ?? "placeholder-key",
)
