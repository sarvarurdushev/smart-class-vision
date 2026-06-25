import { supabase, isDemoMode } from "@/lib/supabase"
import type { Feedback, InsertFeedback } from "@/lib/database.types"
import { mockFeedback } from "@/lib/mock-data"

export async function getFeedbackByTeacher(teacherId: string): Promise<Feedback[]> {
  if (isDemoMode) return mockFeedback.filter((f) => f.teacher_id === teacherId)
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function getFeedbackByStudent(studentId: string): Promise<Feedback[]> {
  if (isDemoMode) return mockFeedback.filter((f) => f.student_id === studentId)
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function createFeedback(payload: InsertFeedback): Promise<void> {
  if (isDemoMode) return
  const { error } = await supabase.from("feedback").insert({
    student_id: payload.student_id,
    teacher_id: payload.teacher_id,
    classroom_id: payload.classroom_id ?? null,
    content: payload.content,
    category: payload.category,
    sentiment: payload.sentiment,
    is_shared_with_parent: payload.is_shared_with_parent,
  })
  if (error) throw error
}
