import { supabase } from "@/lib/supabase"
import type { Attendance, InsertAttendance, AttendanceSummary } from "@/lib/database.types"

/**
 * Fetch all attendance rows for a classroom, most recent first.
 * Throws on a Supabase error so callers (e.g. React Query) can surface it.
 */
export async function getAttendanceByClassroom(classroomId: string): Promise<Attendance[]> {
  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .eq("classroom_id", classroomId)
    .order("date", { ascending: false })
  if (error) throw new Error(`Failed to load attendance: ${error.message}`)
  return data ?? []
}

/** Fetch attendance rows for a single student, most recent first. */
export async function getAttendanceByStudent(studentId: string): Promise<Attendance[]> {
  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .eq("student_id", studentId)
    .order("date", { ascending: false })
  if (error) throw new Error(`Failed to load attendance: ${error.message}`)
  return data ?? []
}

/** Insert or update a batch of attendance records (idempotent per student/classroom/date). */
export async function upsertAttendance(records: InsertAttendance[]): Promise<void> {
  if (records.length === 0) return
  const { error } = await supabase
    .from("attendance")
    .upsert(records, { onConflict: "student_id,classroom_id,date" })
  if (error) throw new Error(`Failed to save attendance: ${error.message}`)
}

/** Aggregate raw attendance rows into per-student summaries. Pure function — no I/O. */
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
