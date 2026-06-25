import { supabase, isDemoMode } from "@/lib/supabase"
import type { Analytics } from "@/lib/database.types"
import { mockAnalytics } from "@/lib/mock-data"

export async function getAnalyticsByClassroom(classroomId: string, days = 7): Promise<Analytics[]> {
  if (isDemoMode) return mockAnalytics
  const since = new Date()
  since.setDate(since.getDate() - days)
  const { data, error } = await supabase
    .from("analytics")
    .select("*")
    .eq("classroom_id", classroomId)
    .gte("date", since.toISOString().slice(0, 10))
    .order("date", { ascending: true })
  if (error) throw error
  return data
}

export async function getLatestAnalytics(classroomId: string): Promise<Analytics | null> {
  if (isDemoMode) return mockAnalytics[mockAnalytics.length - 1] ?? null
  const { data, error } = await supabase
    .from("analytics")
    .select("*")
    .eq("classroom_id", classroomId)
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
