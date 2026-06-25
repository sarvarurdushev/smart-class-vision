import { createFileRoute, Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import {
  GitBranch, School, Users, GraduationCap,
  Heart, TrendingUp, ArrowRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { getBranches, getClassrooms, getTeachers, getStudents, getParentStudents } from "@/lib/mock-data"

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
})

function AdminDashboard() {
  const { data: branches = [] } = useQuery({ queryKey: ["branches"], queryFn: getBranches })
  const { data: classrooms = [] } = useQuery({ queryKey: ["classrooms"], queryFn: getClassrooms })
  const { data: teachers = [] } = useQuery({ queryKey: ["teachers"], queryFn: getTeachers })
  const { data: students = [] } = useQuery({ queryKey: ["students"], queryFn: getStudents })
  const { data: parentStudents = [] } = useQuery({ queryKey: ["parent_students"], queryFn: getParentStudents })

  const stats = [
    { label: "Branches", value: branches.length, icon: GitBranch, to: "/admin/branches", color: "text-violet-600" },
    { label: "Classrooms", value: classrooms.length, icon: School, to: "/admin/classrooms", color: "text-blue-600" },
    { label: "Teachers", value: teachers.length, icon: Users, to: "/admin/teachers", color: "text-sky-600" },
    { label: "Students", value: students.length, icon: GraduationCap, to: "/admin/students", color: "text-green-600" },
    { label: "Parent Links", value: parentStudents.length, icon: Heart, to: "/admin/parents", color: "text-rose-600" },
  ]

  const totalEnrollment = students.filter((s) => s.status === "active").length
  const totalCapacity = classrooms.reduce((a, c) => a + c.capacity, 0)
  const enrollmentPct = totalCapacity > 0 ? Math.round((totalEnrollment / totalCapacity) * 100) : 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Overview of Al-Farabi Academy across all branches.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, to, color }) => (
          <Link key={to} to={to}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`rounded-lg bg-muted p-2 ${color}`}>
                  <Icon className="size-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </div>
                <ArrowRight className="ml-auto size-4 text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="size-4" />
              Enrollment Rate
            </CardTitle>
            <CardDescription>Active students vs total capacity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Active students</span>
              <span className="font-medium">{totalEnrollment} / {totalCapacity}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${enrollmentPct}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{enrollmentPct}% capacity filled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="size-4" />
              Branches Overview
            </CardTitle>
            <CardDescription>Classrooms and students per branch</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {branches.map((branch) => {
                const branchClassrooms = classrooms.filter((c) => c.branch_id === branch.id)
                const branchStudents = students.filter((s) =>
                  branchClassrooms.some((c) => c.id === s.classroom_id)
                )
                return (
                  <div key={branch.id} className="flex items-center justify-between rounded-md px-3 py-2 bg-muted/50 text-sm">
                    <span className="font-medium truncate max-w-[180px]">{branch.name.split("—")[1]?.trim() ?? branch.name}</span>
                    <div className="flex gap-3 text-muted-foreground shrink-0">
                      <span>{branchClassrooms.length} classes</span>
                      <span>{branchStudents.length} students</span>
                    </div>
                  </div>
                )
              })}
              {branches.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No branches yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
