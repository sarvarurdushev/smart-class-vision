import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isDemoMode =
  !supabaseUrl || supabaseUrl === "https://your-project-ref.supabase.co"

if (isDemoMode) {
  console.info(
    "[SmartClass Vision] Running in demo mode — " +
      "create a .env file from .env.example to connect a real Supabase project.",
  )
}

export const supabase = createClient<Database>(
  supabaseUrl ?? "https://placeholder.supabase.co",
  supabaseAnonKey ?? "placeholder-key",
)
