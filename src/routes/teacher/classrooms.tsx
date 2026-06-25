import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { CalendarCheck, CheckCircle2, XCircle, Clock, MinusCircle } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { getClassrooms, getStudents, getAttendance } from "@/lib/mock-data"
import { summarizeAttendance } from "@/services/attendance"
import type { AttendanceStatus } from "@/lib/database.types"

export const Route = createFileRoute("/teacher/classrooms")({
  component: ClassroomsPage,
})

const statusConfig: Record<AttendanceStatus, { label: string; icon: React.ComponentType<{ className?: string }>; variant: "default" | "destructive" | "secondary" | "outline" }> = {
  present: { label: "Present", icon: CheckCircle2, variant: "default" },
  absent: { label: "Absent", icon: XCircle, variant: "destructive" },
  late: { label: "Late", icon: Clock, variant: "secondary" },
  excused: { label: "Excused", icon: MinusCircle, variant: "outline" },
}

function ClassroomsPage() {
  const { data: classrooms = [], isLoading: classroomsLoading } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  })
  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
  })
  const { data: attendance = [] } = useQuery({
    queryKey: ["attendance"],
    queryFn: getAttendance,
  })

  const [selectedClassroom, setSelectedClassroom] = useState("")
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({})

  const isLoading = classroomsLoading || studentsLoading
  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  const activeClassroomId = selectedClassroom || classrooms[0]?.id || ""
  const classroom = classrooms.find((c) => c.id === activeClassroomId)
  const classStudents = students.filter((s) => s.classroom_id === activeClassroomId)
  const summaries = summarizeAttendance(attendance.filter((a) => a.classroom_id === activeClassroomId))

  function markAttendance(studentId: string, status: AttendanceStatus) {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }))
  }

  function submitAttendance() {
    toast.success("Attendance saved (demo mode)")
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Classrooms</h1>
        <Select value={activeClassroomId} onValueChange={setSelectedClassroom}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select classroom" />
          </SelectTrigger>
          <SelectContent>
            {classrooms.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {classroom && (
        <div className="grid grid-cols-3 gap-4 text-sm">
          <Card><CardContent className="p-4"><p className="text-muted-foreground">Grade</p><p className="font-semibold">{classroom.grade_level}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-muted-foreground">Room</p><p className="font-semibold">{classroom.room_number}</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-muted-foreground">Capacity</p><p className="font-semibold">{classStudents.length} / {classroom.capacity}</p></CardContent></Card>
        </div>
      )}

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">
            <CalendarCheck className="h-4 w-4 mr-1.5" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Mark Today's Attendance</CardTitle>
              <Button size="sm" onClick={submitAttendance}>Save</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Attendance Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {classStudents.map((student) => {
                    const summary = summaries.find((s) => s.student_id === student.id)
                    const current = attendanceMap[student.id] ?? "present"
                    return (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.full_name}</TableCell>
                        <TableCell>
                          <Select value={current} onValueChange={(v) => markAttendance(student.id, v as AttendanceStatus)}>
                            <SelectTrigger className="w-36 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {(Object.entries(statusConfig) as [AttendanceStatus, typeof statusConfig[AttendanceStatus]][]).map(([key, cfg]) => (
                                <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {summary ? (
                            <div className="flex items-center gap-2">
                              <Progress value={summary.rate} className="w-20 h-2" />
                              <span className="text-xs text-muted-foreground">{summary.rate}%</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">No data</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {classStudents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground text-sm py-8">
                        No students in this classroom.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {classStudents.map((student) => {
              const summary = summaries.find((s) => s.student_id === student.id)
              return (
                <Card key={student.id}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                      {student.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{student.full_name}</p>
                      <p className="text-xs text-muted-foreground">{student.student_code}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={student.status === "active" ? "default" : "secondary"} className="text-xs">
                        {student.status}
                      </Badge>
                      {summary && (
                        <p className="text-xs text-muted-foreground mt-1">{summary.rate}% present</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
            {classStudents.length === 0 && (
              <p className="text-sm text-muted-foreground col-span-2">No students found.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
