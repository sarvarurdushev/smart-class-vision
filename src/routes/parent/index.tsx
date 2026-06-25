import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { LogOut, BookOpen, MessageSquare, TrendingUp, Star } from "lucide-react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "@/lib/auth"
import { isDemoMode } from "@/lib/supabase"
import {
  getParentStudentsByParent, getStudents, getClassrooms, getFeedback,
  getAttendance, getAnalytics,
} from "@/lib/mock-data"
import { summarizeAttendance } from "@/services/attendance"
import type { Student } from "@/lib/database.types"

export const Route = createFileRoute("/parent/")({
  component: ParentDashboard,
})

const strengthsData: Record<string, string[]> = {
  s1: ["Strong in Mathematics", "Excellent class participation", "Good leadership skills"],
  s2: ["Creative thinker", "Consistent homework completion", "Friendly with peers"],
  s4: ["Scientific aptitude", "Excellent written work", "High attention to detail"],
}
const recommendationsData: Record<string, string[]> = {
  s1: ["Continue practicing physics problems", "Consider joining the math olympiad"],
  s2: ["Extra fraction exercises recommended", "Encourage reading to build vocabulary"],
  s4: ["Explore science fair participation", "Maintain current study schedule"],
}

function ParentDashboard() {
  const { user, demoParentId, signOut } = useAuth()
  const parentId = isDemoMode ? demoParentId : user?.id

  const { data: links = [] } = useQuery({
    queryKey: ["parent_students", parentId],
    queryFn: () => parentId ? getParentStudentsByParent(parentId) : Promise.resolve([]),
    enabled: !!parentId,
  })
  const { data: allStudents = [] } = useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
  })

  const children = links
    .map((l) => allStudents.find((s) => s.id === l.student_id))
    .filter((s): s is Student => s !== undefined)

  async function handleSignOut() {
    await signOut()
    toast.success("Signed out")
  }

  if (children.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">No children linked to your account.</p>
        <Button variant="outline" onClick={handleSignOut}>Sign Out</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <span className="font-semibold">Parent Portal</span>
          {isDemoMode && <Badge variant="secondary" className="text-xs">Demo</Badge>}
        </div>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </header>

      <div className="p-6">
        <Tabs defaultValue={children[0]?.id}>
          <TabsList className="mb-6">
            {children.map((child) => (
              <TabsTrigger key={child.id} value={child.id}>{child.full_name.split(" ")[0]}</TabsTrigger>
            ))}
          </TabsList>

          {children.map((child) => (
            <TabsContent key={child.id} value={child.id}>
              <ChildView child={child} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}

function ChildView({ child }: { child: Student }) {
  const { data: classrooms = [] } = useQuery({ queryKey: ["classrooms"], queryFn: getClassrooms })
  const { data: feedbacks = [] } = useQuery({ queryKey: ["feedback"], queryFn: getFeedback })
  const { data: attendance = [] } = useQuery({ queryKey: ["attendance"], queryFn: getAttendance })
  const { data: analytics = [] } = useQuery({ queryKey: ["analytics"], queryFn: getAnalytics })

  const classroom = classrooms.find((c) => c.id === child.classroom_id)
  const childFeedbacks = feedbacks.filter((f) => f.student_id === child.id && f.is_shared_with_parent)
  const childAttendance = attendance.filter((a) => a.student_id === child.id)
  const [summary] = summarizeAttendance(childAttendance)
  const strengths = strengthsData[child.id] ?? ["Hard-working student", "Positive attitude"]
  const recommendations = recommendationsData[child.id] ?? ["Continue regular practice"]

  const chartData = analytics.map((a) => ({
    date: new Date(a.date).toLocaleDateString("en-US", { weekday: "short" }),
    attention: a.attention_score ?? 0,
    engagement: a.engagement_score ?? 0,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
          {child.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
        </div>
        <div>
          <h2 className="text-xl font-bold">{child.full_name}</h2>
          <p className="text-sm text-muted-foreground">{classroom?.name} · {classroom?.grade_level}</p>
        </div>
        <Badge variant={child.status === "active" ? "default" : "secondary"} className="ml-auto">
          {child.status}
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summary && (
          <>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground mb-1">Attendance Rate</p><p className="text-2xl font-bold">{summary.rate}%</p><Progress value={summary.rate} className="mt-2 h-1.5" /></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground mb-1">Days Present</p><p className="text-2xl font-bold">{summary.present}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground mb-1">Days Absent</p><p className="text-2xl font-bold">{summary.absent}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground mb-1">Late Arrivals</p><p className="text-2xl font-bold">{summary.late}</p></CardContent></Card>
          </>
        )}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Weekly Classroom Attention & Engagement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="parentGradA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="parentGradE" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="attention" stroke="#6366f1" fill="url(#parentGradA)" name="Attention" />
              <Area type="monotone" dataKey="engagement" stroke="#22c55e" fill="url(#parentGradE)" name="Engagement" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {strengths.map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500 shrink-0" />
                {s}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recommendations.map((r, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                {r}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="font-semibold text-base mb-3 flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Teacher Feedback
        </h3>
        <div className="space-y-3">
          {childFeedbacks.length === 0 && (
            <p className="text-sm text-muted-foreground">No feedback shared with you yet.</p>
          )}
          {childFeedbacks.map((fb) => (
            <Card key={fb.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground">{new Date(fb.created_at).toLocaleDateString()}</p>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="text-xs">{fb.category}</Badge>
                    <Badge
                      variant={fb.sentiment === "positive" ? "default" : fb.sentiment === "negative" ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {fb.sentiment}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm">{fb.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
