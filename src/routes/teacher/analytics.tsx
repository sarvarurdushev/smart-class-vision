import { createFileRoute } from "@tanstack/react-router"
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts"
import { Brain, TrendingUp, Smile, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useQuery } from "@tanstack/react-query"
import { getAnalytics } from "@/lib/mock-data"

export const Route = createFileRoute("/teacher/analytics")({
  component: AnalyticsPage,
})

const COLORS = ["#22c55e", "#94a3b8", "#f59e0b", "#3b82f6", "#8b5cf6"]

const aiInsights = [
  {
    type: "strength",
    icon: TrendingUp,
    title: "High Engagement Trend",
    body: "Classroom engagement has been consistently above 70% this week. Students respond well to interactive exercises.",
  },
  {
    type: "strength",
    icon: Smile,
    title: "Positive Emotional Climate",
    body: "Happy and neutral emotions account for over 70% of detected states, indicating a healthy learning environment.",
  },
  {
    type: "recommendation",
    icon: AlertCircle,
    title: "Attention Dip on Wednesdays",
    body: "Attention scores drop noticeably mid-week. Consider introducing a short energizer activity after the first 20 minutes.",
  },
  {
    type: "recommendation",
    icon: Brain,
    title: "Confused State at 12%",
    body: "A moderate confusion rate suggests some students struggle with current material. A brief comprehension check is recommended.",
  },
]

function AnalyticsPage() {
  const { data: analytics = [], isLoading, error } = useQuery({
    queryKey: ["analytics"],
    queryFn: getAnalytics,
  })

  if (isLoading) return <div className="p-6 text-muted-foreground text-sm">Loading…</div>
  if (error) return <div className="p-6 text-destructive text-sm">Failed to load analytics.</div>

  const latest = analytics[analytics.length - 1]

  const weeklyData = analytics.map((a) => ({
    date: new Date(a.date).toLocaleDateString("en-US", { weekday: "short" }),
    attention: a.attention_score ?? 0,
    engagement: a.engagement_score ?? 0,
  }))

  const emotionData = latest
    ? [
        { name: "Happy", value: latest.emotion_happy ?? 0 },
        { name: "Neutral", value: latest.emotion_neutral ?? 0 },
        { name: "Confused", value: latest.emotion_confused ?? 0 },
        { name: "Sad", value: latest.emotion_sad ?? 0 },
        { name: "Surprised", value: latest.emotion_surprised ?? 0 },
      ]
    : []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Insights — Grade 7-A</h1>
        <p className="text-muted-foreground text-sm mt-1">7-day classroom analytics powered by vision AI</p>
      </div>

      {latest && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Attention Score", value: `${latest.attention_score ?? 0}%`, trend: "up" },
            { label: "Engagement Score", value: `${latest.engagement_score ?? 0}%`, trend: "up" },
            { label: "Happy + Neutral", value: `${(latest.emotion_happy ?? 0) + (latest.emotion_neutral ?? 0)}%`, trend: "up" },
            { label: "Confused", value: `${latest.emotion_confused ?? 0}%`, trend: "down" },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="p-5">
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Weekly Attention & Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="gradAttention" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradEngagement" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="attention" stroke="#6366f1" fill="url(#gradAttention)" name="Attention" />
                <Area type="monotone" dataKey="engagement" stroke="#22c55e" fill="url(#gradEngagement)" name="Engagement" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Today's Emotion Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={emotionData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {emotionData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Daily Attention Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="attention" fill="#6366f1" name="Attention" radius={[4, 4, 0, 0]} />
              <Bar dataKey="engagement" fill="#22c55e" name="Engagement" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI-Generated Insights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {aiInsights.map((insight, i) => (
            <Card key={i} className="border-l-4" style={{ borderLeftColor: insight.type === "strength" ? "#22c55e" : "#f59e0b" }}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <insight.icon className="h-4 w-4" style={{ color: insight.type === "strength" ? "#22c55e" : "#f59e0b" }} />
                  <p className="font-semibold text-sm">{insight.title}</p>
                  <Badge variant="outline" className="text-xs ml-auto">
                    {insight.type === "strength" ? "Strength" : "Recommendation"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{insight.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
