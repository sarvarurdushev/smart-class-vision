import { useEffect, useRef, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { CameraOff, Wifi, WifiOff, Brain, Users, Smile } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getClassrooms, getAnalytics } from "@/lib/mock-data"

export const Route = createFileRoute("/monitor/")({
  component: LiveFeedPage,
})

type LiveMetrics = {
  attention: number
  engagement: number
  studentCount: number
  emotionHappy: number
  emotionNeutral: number
  emotionConfused: number
  emotionSad: number
}

function randomize(base: number, range: number) {
  return Math.max(0, Math.min(100, Math.round(base + (Math.random() - 0.5) * range)))
}

function LiveFeedPage() {
  const { data: classrooms = [] } = useQuery({ queryKey: ["classrooms"], queryFn: getClassrooms })
  const { data: analytics = [] } = useQuery({ queryKey: ["analytics"], queryFn: getAnalytics })

  const seed = analytics[analytics.length - 1]

  const [isLive, setIsLive] = useState(false)
  const [selectedClassroom, setSelectedClassroom] = useState("")
  const [metrics, setMetrics] = useState<LiveMetrics>({
    attention: seed?.attention_score ?? 75,
    engagement: seed?.engagement_score ?? 70,
    studentCount: 24,
    emotionHappy: seed?.emotion_happy ?? 45,
    emotionNeutral: seed?.emotion_neutral ?? 35,
    emotionConfused: seed?.emotion_confused ?? 12,
    emotionSad: seed?.emotion_sad ?? 8,
  })
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (isLive) {
      intervalRef.current = setInterval(() => {
        setMetrics((prev) => ({
          attention: randomize(prev.attention, 8),
          engagement: randomize(prev.engagement, 6),
          studentCount: Math.max(20, Math.min(28, prev.studentCount + (Math.random() > 0.8 ? (Math.random() > 0.5 ? 1 : -1) : 0))),
          emotionHappy: randomize(prev.emotionHappy, 5),
          emotionNeutral: randomize(prev.emotionNeutral, 5),
          emotionConfused: randomize(prev.emotionConfused, 4),
          emotionSad: randomize(prev.emotionSad, 3),
        }))
      }, 2000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isLive])

  const activeClassroomId = selectedClassroom || classrooms[0]?.id || ""
  const classroom = classrooms.find((c) => c.id === activeClassroomId)

  const attentionColor = metrics.attention >= 70 ? "bg-green-500" : metrics.attention >= 50 ? "bg-yellow-500" : "bg-red-500"
  const engagementColor = metrics.engagement >= 70 ? "bg-green-500" : metrics.engagement >= 50 ? "bg-yellow-500" : "bg-red-500"

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Live Camera Feed</h1>
          <p className="text-muted-foreground text-sm mt-1">Real-time attention and emotion monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={activeClassroomId} onValueChange={setSelectedClassroom}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {classrooms.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={isLive ? "destructive" : "default"}
            onClick={() => setIsLive((v) => !v)}
          >
            {isLive ? <><WifiOff className="h-4 w-4 mr-2" />Stop</> : <><Wifi className="h-4 w-4 mr-2" />Start Session</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="relative bg-gray-950 aspect-video flex items-center justify-center">
              {isLive ? (
                <>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="grid grid-cols-6 gap-3 p-6 w-full">
                      {Array.from({ length: metrics.studentCount }).map((_, i) => {
                        const isAttentive = Math.random() > 0.25
                        return (
                          <div
                            key={i}
                            className={`aspect-square rounded-sm flex items-center justify-center text-xs transition-colors ${isAttentive ? "bg-green-500/20 border border-green-500/40" : "bg-red-500/20 border border-red-500/40"}`}
                          >
                            <span className="text-[8px]">👤</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs text-white font-medium">LIVE</span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{classroom?.name}</Badge>
                    <Badge variant="secondary" className="text-xs flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {metrics.studentCount}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 grid grid-cols-2 gap-2">
                    <div className="bg-black/60 rounded px-2 py-1 text-xs text-white">
                      <span className="text-green-400">Attention:</span> {metrics.attention}%
                    </div>
                    <div className="bg-black/60 rounded px-2 py-1 text-xs text-white">
                      <span className="text-blue-400">Engagement:</span> {metrics.engagement}%
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 text-gray-600">
                  <CameraOff className="h-12 w-12" />
                  <p className="text-sm">Session not started</p>
                  <p className="text-xs text-gray-700">Click "Start Session" to begin AI monitoring</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                Live Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Attention</span>
                  <span className="font-semibold">{metrics.attention}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`${attentionColor} h-2 rounded-full transition-all duration-500`} style={{ width: `${metrics.attention}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Engagement</span>
                  <span className="font-semibold">{metrics.engagement}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`${engagementColor} h-2 rounded-full transition-all duration-500`} style={{ width: `${metrics.engagement}%` }} />
                </div>
              </div>
              <div className="pt-1 border-t">
                <p className="text-xs text-muted-foreground mb-2">Students detected</p>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-xl font-bold">{metrics.studentCount}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Smile className="h-4 w-4 text-yellow-500" />
                Emotion Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Happy", value: metrics.emotionHappy, color: "bg-green-500" },
                { label: "Neutral", value: metrics.emotionNeutral, color: "bg-slate-400" },
                { label: "Confused", value: metrics.emotionConfused, color: "bg-yellow-500" },
                { label: "Sad", value: metrics.emotionSad, color: "bg-blue-400" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{label}</span>
                    <span>{value}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className={`${color} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/40">
            <div className={`h-2 w-2 rounded-full ${isLive ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            <span className="text-xs text-muted-foreground">
              {isLive ? `Updating every 2s · ${classroom?.name}` : "Session inactive"}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
