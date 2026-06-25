// Auto-maintained TypeScript types derived from the Supabase schema.
// Run `supabase gen types typescript` to regenerate from a live project.

export type UserRole = "admin" | "teacher" | "parent"

export type AttendanceStatus = "present" | "absent" | "late" | "excused"

export type FeedbackCategory = "academic" | "behavioral" | "social" | "general"

export type FeedbackSentiment = "positive" | "neutral" | "negative"

export type StudentStatus = "active" | "inactive" | "graduated" | "transferred"

export type TeacherStatus = "active" | "inactive"

export type Gender = "male" | "female" | "other"

export type ParentRelationship =
  | "parent"
  | "guardian"
  | "grandparent"
  | "sibling"
  | "other"

// ─── Table row types ──────────────────────────────────────────────────────────

export type Profile = {
  id: string
  full_name: string
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export type Branch = {
  id: string
  name: string
  address: string | null
  city: string | null
  country: string
  phone: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export type Classroom = {
  id: string
  branch_id: string
  name: string
  grade_level: string | null
  academic_year: string
  capacity: number
  room_number: string | null
  created_at: string
  updated_at: string
}

export type Teacher = {
  id: string
  profile_id: string | null
  branch_id: string
  full_name: string
  email: string
  subject: string | null
  phone: string | null
  hire_date: string | null
  status: TeacherStatus
  created_at: string
  updated_at: string
}

export type TeacherClassroom = {
  teacher_id: string
  classroom_id: string
  is_primary: boolean
  assigned_at: string
}

export type Student = {
  id: string
  classroom_id: string | null
  full_name: string
  date_of_birth: string | null
  gender: Gender | null
  student_code: string | null
  nationality: string | null
  notes: string | null
  status: StudentStatus
  created_at: string
  updated_at: string
}

export type ParentStudent = {
  id: string
  parent_id: string
  student_id: string
  relationship: ParentRelationship
  is_primary: boolean
  created_at: string
}

export type Attendance = {
  id: string
  student_id: string
  classroom_id: string
  date: string
  status: AttendanceStatus
  notes: string | null
  recorded_by: string | null
  created_at: string
}

export type Feedback = {
  id: string
  student_id: string
  teacher_id: string
  classroom_id: string | null
  content: string
  category: FeedbackCategory
  sentiment: FeedbackSentiment
  is_shared_with_parent: boolean
  created_at: string
  updated_at: string
}

export type Analytics = {
  id: string
  classroom_id: string
  student_id: string | null
  date: string
  session_start: string | null
  session_end: string | null
  attention_score: number | null
  engagement_score: number | null
  emotion_happy: number | null
  emotion_neutral: number | null
  emotion_confused: number | null
  emotion_sad: number | null
  emotion_surprised: number | null
  session_duration: number | null
  ai_insights: string | null
  created_at: string
}

// ─── Insert / Update types (omit auto-generated fields) ───────────────────────

export type InsertBranch = Omit<Branch, "id" | "created_at" | "updated_at">
export type UpdateBranch = Partial<InsertBranch>

export type InsertClassroom = Omit<Classroom, "id" | "created_at" | "updated_at">
export type UpdateClassroom = Partial<InsertClassroom>

export type InsertTeacher = Omit<Teacher, "id" | "created_at" | "updated_at">
export type UpdateTeacher = Partial<InsertTeacher>

export type InsertStudent = Omit<Student, "id" | "created_at" | "updated_at">
export type UpdateStudent = Partial<InsertStudent>

export type InsertParentStudent = Omit<ParentStudent, "id" | "created_at">
export type UpdateParentStudent = Partial<Pick<ParentStudent, "relationship" | "is_primary">>

export type InsertAttendance = Omit<Attendance, "id" | "created_at">
export type UpdateAttendance = Partial<Pick<Attendance, "status" | "notes">>

export type InsertFeedback = Omit<Feedback, "id" | "created_at" | "updated_at">
export type UpdateFeedback = Partial<Pick<Feedback, "content" | "category" | "sentiment" | "is_shared_with_parent">>

export type InsertAnalytics = Omit<Analytics, "id" | "created_at">

// ─── Joined / enriched types used in the UI ───────────────────────────────────

export type ClassroomWithBranch = Classroom & { branch: Pick<Branch, "id" | "name"> }

export type TeacherWithBranch = Teacher & { branch: Pick<Branch, "id" | "name"> }

export type StudentWithClassroom = Student & { classroom: Pick<Classroom, "id" | "name"> | null }

export type FeedbackWithTeacher = Feedback & { teacher: Pick<Teacher, "id" | "full_name" | "subject"> }

export type AttendanceSummary = {
  student_id: string
  total: number
  present: number
  absent: number
  late: number
  excused: number
  rate: number
}

export type WeeklyAnalytics = {
  date: string
  attention_score: number
  engagement_score: number
  emotion_happy: number
  emotion_neutral: number
  emotion_confused: number
}

// ─── Supabase Database shape (for typed client) ───────────────────────────────
// Matches the GenericTable shape expected by @supabase/postgrest-js.

type Rels = []

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, "created_at" | "updated_at">
        Update: Partial<Omit<Profile, "id" | "created_at" | "updated_at">>
        Relationships: Rels
      }
      branches: {
        Row: Branch
        Insert: InsertBranch
        Update: UpdateBranch
        Relationships: Rels
      }
      classrooms: {
        Row: Classroom
        Insert: InsertClassroom
        Update: UpdateClassroom
        Relationships: Rels
      }
      teachers: {
        Row: Teacher
        Insert: InsertTeacher
        Update: UpdateTeacher
        Relationships: Rels
      }
      teacher_classrooms: {
        Row: TeacherClassroom
        Insert: Omit<TeacherClassroom, "assigned_at">
        Update: Partial<Pick<TeacherClassroom, "is_primary">>
        Relationships: Rels
      }
      students: {
        Row: Student
        Insert: InsertStudent
        Update: UpdateStudent
        Relationships: Rels
      }
      parent_students: {
        Row: ParentStudent
        Insert: InsertParentStudent
        Update: UpdateParentStudent
        Relationships: Rels
      }
      attendance: {
        Row: Attendance
        Insert: InsertAttendance
        Update: UpdateAttendance
        Relationships: Rels
      }
      feedback: {
        Row: Feedback
        Insert: InsertFeedback
        Update: UpdateFeedback
        Relationships: Rels
      }
      analytics: {
        Row: Analytics
        Insert: InsertAnalytics
        Update: Partial<Pick<Analytics, "ai_insights">>
        Relationships: Rels
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_role: UserRole
      attendance_status: AttendanceStatus
      feedback_category: FeedbackCategory
      feedback_sentiment: FeedbackSentiment
    }
  }
}
