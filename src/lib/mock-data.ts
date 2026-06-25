import type {
  Branch, Classroom, Teacher, Student,
  ParentStudent, Attendance, Feedback, Analytics, Profile,
} from "./database.types"

// ─── Branches ────────────────────────────────────────────────────────────────
export const mockBranches: Branch[] = [
  {
    id: "b1", name: "Al-Farabi Academy — Tashkent Central", address: "12 Amir Temur Street",
    city: "Tashkent", country: "Uzbekistan", phone: "+998 71 123 4567",
    email: "tashkent@alfarabi.uz", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "b2", name: "Al-Farabi Academy — Samarkand", address: "45 Registan Street",
    city: "Samarkand", country: "Uzbekistan", phone: "+998 66 234 5678",
    email: "samarkand@alfarabi.uz", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "b3", name: "Al-Farabi Academy — Bukhara", address: "7 Kalon Square",
    city: "Bukhara", country: "Uzbekistan", phone: "+998 65 345 6789",
    email: "bukhara@alfarabi.uz", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z",
  },
]

// ─── Classrooms ───────────────────────────────────────────────────────────────
export const mockClassrooms: Classroom[] = [
  { id: "c1", branch_id: "b1", name: "Grade 7-A", grade_level: "7th Grade", academic_year: "2024-2025", capacity: 28, room_number: "101", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "c2", branch_id: "b1", name: "Grade 9-B", grade_level: "9th Grade", academic_year: "2024-2025", capacity: 30, room_number: "205", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "c3", branch_id: "b1", name: "Grade 11-A", grade_level: "11th Grade", academic_year: "2024-2025", capacity: 25, room_number: "302", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "c4", branch_id: "b2", name: "Grade 8-A", grade_level: "8th Grade", academic_year: "2024-2025", capacity: 30, room_number: "110", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "c5", branch_id: "b2", name: "Grade 10-B", grade_level: "10th Grade", academic_year: "2024-2025", capacity: 28, room_number: "212", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "c6", branch_id: "b3", name: "Grade 6-A", grade_level: "6th Grade", academic_year: "2024-2025", capacity: 26, room_number: "104", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
]

// ─── Teachers ─────────────────────────────────────────────────────────────────
export const mockTeachers: Teacher[] = [
  { id: "t1", profile_id: null, branch_id: "b1", full_name: "Dilnoza Yusupova", email: "dilnoza@alfarabi.uz", subject: "Mathematics", phone: "+998 90 111 2233", hire_date: "2021-09-01", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "t2", profile_id: null, branch_id: "b1", full_name: "Bobur Karimov", email: "bobur@alfarabi.uz", subject: "Physics", phone: "+998 91 222 3344", hire_date: "2020-09-01", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "t3", profile_id: null, branch_id: "b1", full_name: "Malika Toshmatova", email: "malika@alfarabi.uz", subject: "English", phone: "+998 93 333 4455", hire_date: "2022-09-01", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "t4", profile_id: null, branch_id: "b2", full_name: "Jasur Rахimov", email: "jasur@alfarabi.uz", subject: "Chemistry", phone: "+998 94 444 5566", hire_date: "2019-09-01", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "t5", profile_id: null, branch_id: "b2", full_name: "Nilufar Ergasheva", email: "nilufar@alfarabi.uz", subject: "Biology", phone: "+998 95 555 6677", hire_date: "2023-01-15", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "t6", profile_id: null, branch_id: "b3", full_name: "Sherzod Nazarov", email: "sherzod@alfarabi.uz", subject: "History", phone: "+998 97 666 7788", hire_date: "2020-02-01", status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
]

// ─── Students ─────────────────────────────────────────────────────────────────
export const mockStudents: Student[] = [
  { id: "s1", classroom_id: "c1", full_name: "Azizbek Mirzayev", date_of_birth: "2012-03-15", gender: "male", student_code: "STU001", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s2", classroom_id: "c1", full_name: "Zulfiya Xasanova", date_of_birth: "2012-07-22", gender: "female", student_code: "STU002", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s3", classroom_id: "c1", full_name: "Sanjar Toshqo'ziyev", date_of_birth: "2011-11-30", gender: "male", student_code: "STU003", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s4", classroom_id: "c2", full_name: "Dildora Rahimova", date_of_birth: "2010-05-18", gender: "female", student_code: "STU004", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s5", classroom_id: "c2", full_name: "Otabek Yunusov", date_of_birth: "2010-09-05", gender: "male", student_code: "STU005", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s6", classroom_id: "c2", full_name: "Feruza Sultonova", date_of_birth: "2010-01-12", gender: "female", student_code: "STU006", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s7", classroom_id: "c3", full_name: "Ulugbek Qodirov", date_of_birth: "2008-06-25", gender: "male", student_code: "STU007", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s8", classroom_id: "c3", full_name: "Mohira Abdullayeva", date_of_birth: "2008-02-14", gender: "female", student_code: "STU008", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s9", classroom_id: "c4", full_name: "Bahodir Ismoilov", date_of_birth: "2011-08-08", gender: "male", student_code: "STU009", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s10", classroom_id: "c4", full_name: "Shahnoza Normatova", date_of_birth: "2011-04-20", gender: "female", student_code: "STU010", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s11", classroom_id: "c5", full_name: "Laziz Qosimov", date_of_birth: "2009-12-03", gender: "male", student_code: "STU011", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "s12", classroom_id: "c5", full_name: "Nargiza Xolmatova", date_of_birth: "2009-07-17", gender: "female", student_code: "STU012", nationality: "Uzbek", notes: null, status: "active", created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
]

// ─── Parent–Student links ─────────────────────────────────────────────────────
export const mockParentStudents: ParentStudent[] = [
  { id: "ps1", parent_id: "parent-1", student_id: "s1", relationship: "parent", is_primary: true, created_at: "2024-01-01T00:00:00Z" },
  { id: "ps2", parent_id: "parent-1", student_id: "s2", relationship: "parent", is_primary: true, created_at: "2024-01-01T00:00:00Z" },
  { id: "ps3", parent_id: "parent-2", student_id: "s4", relationship: "parent", is_primary: true, created_at: "2024-01-01T00:00:00Z" },
]

// ─── Profiles (demo parent accounts) ─────────────────────────────────────────
export const mockProfiles: Profile[] = [
  { id: "parent-1", full_name: "Komil Mirzayev", role: "parent", avatar_url: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "parent-2", full_name: "Gulnora Rahimova", role: "parent", avatar_url: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "admin-1", full_name: "Admin User", role: "admin", avatar_url: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
]

// ─── Attendance (last 30 days for s1) ────────────────────────────────────────
function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export const mockAttendance: Attendance[] = [
  ...([0,1,2,4,5,7,8,9,11,12,14,15,16,18,19,21,22,23,25,26]).map((d, i) => ({
    id: `att-s1-${i}`, student_id: "s1", classroom_id: "c1", date: daysAgo(d),
    status: (d % 9 === 0 ? "absent" : d % 7 === 0 ? "late" : "present") as Attendance["status"],
    notes: null, recorded_by: "t1", created_at: new Date().toISOString(),
  })),
  ...([0,1,2,4,5,7,8,9,11,12,14,15,16,18,19]).map((d, i) => ({
    id: `att-s2-${i}`, student_id: "s2", classroom_id: "c1", date: daysAgo(d),
    status: (d % 8 === 0 ? "absent" : "present") as Attendance["status"],
    notes: null, recorded_by: "t1", created_at: new Date().toISOString(),
  })),
]

// ─── Feedback ─────────────────────────────────────────────────────────────────
export const mockFeedback: Feedback[] = [
  { id: "f1", student_id: "s1", teacher_id: "t1", classroom_id: "c1", content: "Azizbek shows excellent understanding of algebra. He consistently helps classmates and demonstrates strong problem-solving skills.", category: "academic", sentiment: "positive", is_shared_with_parent: true, created_at: daysAgo(3) + "T10:00:00Z", updated_at: daysAgo(3) + "T10:00:00Z" },
  { id: "f2", student_id: "s1", teacher_id: "t2", classroom_id: "c1", content: "He needs to pay more attention during physics experiments. Safety protocols are important.", category: "behavioral", sentiment: "neutral", is_shared_with_parent: true, created_at: daysAgo(7) + "T14:00:00Z", updated_at: daysAgo(7) + "T14:00:00Z" },
  { id: "f3", student_id: "s1", teacher_id: "t3", classroom_id: "c1", content: "Outstanding improvement in English speaking. Azizbek participated actively in today's debate session.", category: "academic", sentiment: "positive", is_shared_with_parent: true, created_at: daysAgo(12) + "T09:00:00Z", updated_at: daysAgo(12) + "T09:00:00Z" },
  { id: "f4", student_id: "s2", teacher_id: "t1", classroom_id: "c1", content: "Zulfiya is struggling with fractions. Recommend extra practice exercises at home.", category: "academic", sentiment: "negative", is_shared_with_parent: true, created_at: daysAgo(5) + "T11:00:00Z", updated_at: daysAgo(5) + "T11:00:00Z" },
  { id: "f5", student_id: "s4", teacher_id: "t2", classroom_id: "c2", content: "Dildora's lab reports are exemplary. She has a natural talent for scientific inquiry.", category: "academic", sentiment: "positive", is_shared_with_parent: true, created_at: daysAgo(2) + "T15:00:00Z", updated_at: daysAgo(2) + "T15:00:00Z" },
]

// ─── Analytics (7-day window for classroom c1) ────────────────────────────────
export const mockAnalytics: Analytics[] = Array.from({ length: 7 }, (_, i) => ({
  id: `anl-c1-${i}`,
  classroom_id: "c1",
  student_id: null,
  date: daysAgo(6 - i),
  session_start: daysAgo(6 - i) + "T08:00:00Z",
  session_end: daysAgo(6 - i) + "T09:30:00Z",
  attention_score: 60 + Math.round(Math.random() * 30),
  engagement_score: 55 + Math.round(Math.random() * 35),
  emotion_happy: 40 + Math.round(Math.random() * 20),
  emotion_neutral: 30 + Math.round(Math.random() * 20),
  emotion_confused: 10 + Math.round(Math.random() * 15),
  emotion_sad: 5 + Math.round(Math.random() * 10),
  emotion_surprised: 5 + Math.round(Math.random() * 10),
  session_duration: 5400,
  ai_insights: null,
  created_at: new Date().toISOString(),
}))
