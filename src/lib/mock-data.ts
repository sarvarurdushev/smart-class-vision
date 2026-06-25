// ─────────────────────────────────────────────────────────────────────────────
// Data access layer.
//
// The in-memory demo dataset has been removed. Data now comes from the live
// Supabase project via the typed `getX()` helpers below. Each helper throws on
// a Supabase error so callers (React Query, route loaders) can show loading and
// error states.
//
// The `mockX` named exports are retained TEMPORARILY as empty-array fallbacks so
// the route/components that still reference them at module scope keep compiling.
// They are deprecated — migrate consumers to the `getX()` helpers, then delete.
// ─────────────────────────────────────────────────────────────────────────────

import { supabase } from "./supabase"
import type {
  Branch, Classroom, Teacher, Student,
  ParentStudent, Attendance, Feedback, Analytics, Profile,
} from "./database.types"

// ─── Live fetch helpers ───────────────────────────────────────────────────────

export async function getBranches(): Promise<Branch[]> {
  const { data, error } = await supabase.from("branches").select("*").order("name")
  if (error) throw new Error(`Failed to load branches: ${error.message}`)
  return data ?? []
}

export async function getClassrooms(): Promise<Classroom[]> {
  const { data, error } = await supabase.from("classrooms").select("*").order("name")
  if (error) throw new Error(`Failed to load classrooms: ${error.message}`)
  return data ?? []
}

export async function getTeachers(): Promise<Teacher[]> {
  const { data, error } = await supabase.from("teachers").select("*").order("full_name")
  if (error) throw new Error(`Failed to load teachers: ${error.message}`)
  return data ?? []
}

export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase.from("students").select("*").order("full_name")
  if (error) throw new Error(`Failed to load students: ${error.message}`)
  return data ?? []
}

export async function getStudentsByClassroom(classroomId: string): Promise<Student[]> {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("classroom_id", classroomId)
    .order("full_name")
  if (error) throw new Error(`Failed to load students: ${error.message}`)
  return data ?? []
}

export async function getParentStudents(): Promise<ParentStudent[]> {
  const { data, error } = await supabase.from("parent_students").select("*")
  if (error) throw new Error(`Failed to load parent links: ${error.message}`)
  return data ?? []
}

export async function getParentStudentsByParent(parentId: string): Promise<ParentStudent[]> {
  const { data, error } = await supabase
    .from("parent_students")
    .select("*")
    .eq("parent_id", parentId)
  if (error) throw new Error(`Failed to load parent links: ${error.message}`)
  return data ?? []
}

export async function getProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from("profiles").select("*").order("full_name")
  if (error) throw new Error(`Failed to load profiles: ${error.message}`)
  return data ?? []
}

export async function getAttendance(): Promise<Attendance[]> {
  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .order("date", { ascending: false })
  if (error) throw new Error(`Failed to load attendance: ${error.message}`)
  return data ?? []
}

export async function getFeedback(): Promise<Feedback[]> {
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Failed to load feedback: ${error.message}`)
  return data ?? []
}

export async function getAnalytics(): Promise<Analytics[]> {
  const { data, error } = await supabase
    .from("analytics")
    .select("*")
    .order("date", { ascending: true })
  if (error) throw new Error(`Failed to load analytics: ${error.message}`)
  return data ?? []
}

// ─── Deprecated empty-array fallbacks (compile shims for un-migrated routes) ───

/** @deprecated Use `getBranches()`. Empty until consumers are migrated. */
export const mockBranches: Branch[] = []
/** @deprecated Use `getClassrooms()`. Empty until consumers are migrated. */
export const mockClassrooms: Classroom[] = []
/** @deprecated Use `getTeachers()`. Empty until consumers are migrated. */
export const mockTeachers: Teacher[] = []
/** @deprecated Use `getStudents()`. Empty until consumers are migrated. */
export const mockStudents: Student[] = []
/** @deprecated Use `getParentStudents()`. Empty until consumers are migrated. */
export const mockParentStudents: ParentStudent[] = []
/** @deprecated Use `getProfiles()`. Empty until consumers are migrated. */
export const mockProfiles: Profile[] = []
/** @deprecated Use `getAttendance()`. Empty until consumers are migrated. */
export const mockAttendance: Attendance[] = []
/** @deprecated Use `getFeedback()`. Empty until consumers are migrated. */
export const mockFeedback: Feedback[] = []
/** @deprecated Use `getAnalytics()`. Empty until consumers are migrated. */
export const mockAnalytics: Analytics[] = []
