import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { Users, MessageSquare, CalendarCheck, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getTeachers, getClassrooms, getStudents, getFeedback, getAttendance } from "@/lib/mock-data"
import { summarizeAttendance } from "@/services/attendance"

export const Route = createFileRoute("/teacher/")({
  component: TeacherOverview,
})

function TeacherOverview() {
  const { data: teachers = [], isLoading } = useQuery({ queryKey: ["teachers"], queryFn: getTeachers })
  const { data: classrooms = [] } = useQuery({ queryKey: ["classrooms"], queryFn: getClassrooms })
  const { data: students = [] } = useQuery({ queryKey: ["students"], queryFn: getStudents })
  const { data: feedbacks = [] } = useQuery({ queryKey: ["feedback"], queryFn: getFeedback })
  const { data: attendance = [] } = useQuery({ queryKey: ["attendance"], queryFn: getAttendance })

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  const teacher = teachers[0]
  if (!teacher) return <div className="p-6 text-muted-foreground text-sm">No teacher profile found.</div>

  const myFeedback = feedbacks.filter((f) => f.teacher_id === teacher.id)
  const summaries = summarizeAttendance(attendance)
  const avgRate = summaries.length
    ? Math.round(summaries.reduce((acc, s) => acc + s.rate, 0) / summaries.length)
    : 0

  const stats = [
    { label: "My Classrooms", value: classrooms.length, icon: Users },
    { label: "My Students", value: students.length, icon: Users },
    { label: "Feedback Given", value: myFeedback.length, icon: MessageSquare },
    { label: "Avg Attendance", value: `${avgRate}%`, icon: CalendarCheck },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {teacher.full_name}</h1>
        <p className="text-muted-foreground text-sm mt-1">{teacher.subject} · {teacher.email}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-2 rounded-lg bg-muted text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">My Classrooms</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {classrooms.map((cls) => {
              const count = students.filter((s) => s.classroom_id === cls.id).length
              return (
                <div key={cls.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/40">
                  <div>
                    <p className="font-medium text-sm">{cls.name}</p>
                    <p className="text-xs text-muted-foreground">{cls.grade_level} · Room {cls.room_number}</p>
                  </div>
                  <Badge variant="secondary">{count} students</Badge>
                </div>
              )
            })}
            {classrooms.length === 0 && (
              <p className="text-sm text-muted-foreground">No classrooms found.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Recent Feedback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {myFeedback.slice(0, 3).map((fb) => {
              const student = students.find((s) => s.id === fb.student_id)
              return (
                <div key={fb.id} className="p-3 rounded-lg border bg-muted/40">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{student?.full_name}</p>
                    <Badge
                      variant={fb.sentiment === "positive" ? "default" : fb.sentiment === "negative" ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {fb.sentiment}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{fb.content}</p>
                </div>
              )
            })}
            {myFeedback.length === 0 && (
              <p className="text-sm text-muted-foreground">No feedback given yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
