import { createFileRoute } from "@tanstack/react-router"
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts"
import { Calendar, TrendingUp, Brain, Award } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getClassrooms, getAnalytics } from "@/lib/mock-data"

export const Route = createFileRoute("/monitor/dashboard")({
  component: AnalyticsDashboard,
})

function AnalyticsDashboard() {
  const { data: classrooms = [], isLoading: classroomsLoading } = useQuery({
    queryKey: ["classrooms"],
    queryFn: getClassrooms,
  })
  const { data: analytics = [], isLoading: analyticsLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: getAnalytics,
  })

  const [selectedClassroom, setSelectedClassroom] = useState("")

  const isLoading = classroomsLoading || analyticsLoading
  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>

  const activeClassroom = selectedClassroom || classrooms[0]?.id || ""

  const weeklyData = analytics
    .filter((a) => !activeClassroom || a.classroom_id === activeClassroom)
    .map((a) => ({
      date: new Date(a.date).toLocaleDateString("en-US", { weekday: "short" }),
      attention: a.attention_score ?? 0,
      engagement: a.engagement_score ?? 0,
      happy: a.emotion_happy ?? 0,
      neutral: a.emotion_neutral ?? 0,
      confused: a.emotion_confused ?? 0,
    }))

  function safeAvg(key: keyof typeof weeklyData[0]) {
    if (weeklyData.length === 0) return 0
    return Math.round(weeklyData.reduce((s, d) => s + (d[key] as number), 0) / weeklyData.length)
  }

  const radarData = [
    { subject: "Attention", value: safeAvg("attention") },
    { subject: "Engagement", value: safeAvg("engagement") },
    { subject: "Happiness", value: safeAvg("happy") },
    { subject: "Focus", value: 100 - safeAvg("confused") },
    { subject: "Positivity", value: Math.round(safeAvg("happy") + safeAvg("neutral")) },
  ]

  const avgAttention = radarData[0].value
  const avgEngagement = radarData[1].value
  const sessionCount = analytics.length
  const bestDay = weeklyData.length > 0
    ? weeklyData.reduce((best, d) => d.attention > best.attention ? d : best, weeklyData[0])
    : null

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">7-day classroom performance overview</p>
        </div>
        <Select value={activeClassroom} onValueChange={setSelectedClassroom}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {classrooms.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg Attention", value: `${avgAttention}%`, icon: Brain, color: "text-indigo-500" },
          { label: "Avg Engagement", value: `${avgEngagement}%`, icon: TrendingUp, color: "text-green-500" },
          { label: "Sessions Recorded", value: sessionCount, icon: Calendar, color: "text-blue-500" },
          { label: "Best Day", value: bestDay?.date ?? "—", icon: Award, color: "text-yellow-500" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-muted ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Attention & Engagement Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="dashGradA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dashGradE" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="attention" stroke="#6366f1" fill="url(#dashGradA)" name="Attention" />
                <Area type="monotone" dataKey="engagement" stroke="#22c55e" fill="url(#dashGradE)" name="Engagement" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Performance Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Class" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Daily Emotion Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyData} stackOffset="expand">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
                <Tooltip formatter={(v: number) => `${Math.round(v)}%`} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="happy" stackId="e" fill="#22c55e" name="Happy" radius={[0, 0, 0, 0]} />
                <Bar dataKey="neutral" stackId="e" fill="#94a3b8" name="Neutral" />
                <Bar dataKey="confused" stackId="e" fill="#f59e0b" name="Confused" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Attention vs. Engagement Correlation</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="attention" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} name="Attention" />
                <Line type="monotone" dataKey="engagement" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Engagement" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
