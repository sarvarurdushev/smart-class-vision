import { supabase } from "@/lib/supabase"
import type { Feedback, InsertFeedback } from "@/lib/database.types"

/** Fetch all feedback authored by a teacher, most recent first. */
export async function getFeedbackByTeacher(teacherId: string): Promise<Feedback[]> {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to load feedback: ${error.message}`)
  return data ?? []
}

/** Fetch all feedback for a student, most recent first. */
export async function getFeedbackByStudent(studentId: string): Promise<Feedback[]> {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to load feedback: ${error.message}`)
  return data ?? []
}

/** Fetch only the feedback a student's parents are allowed to see. */
export async function getSharedFeedbackByStudent(studentId: string): Promise<Feedback[]> {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .eq("student_id", studentId)
    .eq("is_shared_with_parent", true)
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to load feedback: ${error.message}`)
  return data ?? []
}

/** Create a new feedback row and return the inserted record. */
export async function createFeedback(payload: InsertFeedback): Promise<Feedback> {
  const { data, error } = await supabase
    .from("feedback")
    .insert({
      student_id: payload.student_id,
      teacher_id: payload.teacher_id,
      classroom_id: payload.classroom_id ?? null,
      content: payload.content,
      category: payload.category,
      sentiment: payload.sentiment,
      is_shared_with_parent: payload.is_shared_with_parent,
    })
    .select()
    .single()
  if (error) throw new Error(`Failed to submit feedback: ${error.message}`)
  return data
}
