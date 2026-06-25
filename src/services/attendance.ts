import { supabase, isDemoMode } from "@/lib/supabase"
import type { Attendance, InsertAttendance, AttendanceSummary } from "@/lib/database.types"
import { mockAttendance } from "@/lib/mock-data"

export async function getAttendanceByClassroom(classroomId: string): Promise<Attendance[]> {
  if (isDemoMode) return mockAttendance.filter((a) => a.classroom_id === classroomId)
  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .eq("classroom_id", classroomId)
    .order("date", { ascending: false })
  if (error) throw error
  return data
}

export async function upsertAttendance(records: InsertAttendance[]): Promise<void> {
  if (isDemoMode) return
  const { error } = await supabase.from("attendance").upsert(
    records.map((r) => ({ ...r })),
    { onConflict: "student_id,classroom_id,date" }
  )
  if (error) throw error
}

export function summarizeAttendance(records: Attendance[]): AttendanceSummary[] {
  const map = new Map<string, AttendanceSummary>()
  for (const r of records) {
    if (!map.has(r.student_id)) {
      map.set(r.student_id, { student_id: r.student_id, total: 0, present: 0, absent: 0, late: 0, excused: 0, rate: 0 })
    }
    const s = map.get(r.student_id)!
    s.total++
    s[r.status]++
  }
  for (const s of map.values()) {
    s.rate = s.total > 0 ? Math.round(((s.present + s.late) / s.total) * 100) : 0
  }
  return Array.from(map.values())
}
