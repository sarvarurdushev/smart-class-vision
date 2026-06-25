import { supabase } from "@/lib/supabase"
import type { Analytics } from "@/lib/database.types"

/** Fetch the last `days` of analytics rows for a classroom, oldest first. */
export async function getAnalyticsByClassroom(classroomId: string, days = 7): Promise<Analytics[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)
  const { data, error } = await supabase
    .from("analytics")
    .select("*")
    .eq("classroom_id", classroomId)
    .gte("date", since.toISOString().slice(0, 10))
    .order("date", { ascending: true })
  if (error) throw new Error(`Failed to load analytics: ${error.message}`)
  return data ?? []
}

/** Fetch the most recent analytics row for a classroom, or null if none exist. */
export async function getLatestAnalytics(classroomId: string): Promise<Analytics | null> {
  const { data, error } = await supabase
    .from("analytics")
    .select("*")
    .eq("classroom_id", classroomId)
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`Failed to load analytics: ${error.message}`)
  return data
}
