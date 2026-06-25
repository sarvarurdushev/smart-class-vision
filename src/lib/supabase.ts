import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // Surface a clear message during development if the env vars are missing.
  // Copy `.env.example` to `.env` and fill in your Supabase credentials.
  console.warn(
    "[SmartClass Vision] Missing Supabase environment variables. " +
      "Create a .env file from .env.example with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
  )
}

export const supabase = createClient(
  supabaseUrl ?? "",
  supabaseAnonKey ?? "",
)
