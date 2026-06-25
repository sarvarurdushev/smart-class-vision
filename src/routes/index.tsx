import { createFileRoute, Link } from "@tanstack/react-router"
import {
  BookOpen, Users, GraduationCap,
  Shield, Eye, ArrowRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { isDemoMode } from "@/lib/supabase"

export const Route = createFileRoute("/")({
  component: LandingPage,
})

const portals = [
  {
    to: "/admin",
    icon: Shield,
    title: "Admin Dashboard",
    description: "Manage branches, classrooms, teachers, students, and parent linking across all campuses.",
    color: "bg-violet-500",
    badge: "Management",
  },
  {
    to: "/teacher",
    icon: BookOpen,
    title: "Teacher Portal",
    description: "View assigned classrooms, track student analytics, submit feedback, and review AI insights.",
    color: "bg-blue-500",
    badge: "Educator",
  },
  {
    to: "/parent",
    icon: Users,
    title: "Parent Portal",
    description: "Monitor your child's attendance, weekly progress charts, teacher feedback, and recommendations.",
    color: "bg-green-500",
    badge: "Family",
  },
  {
    to: "/monitor",
    icon: Eye,
    title: "AI Monitoring",
    description: "Live classroom monitoring with attention, emotion, and engagement metrics powered by computer vision.",
    color: "bg-orange-500",
    badge: "AI",
  },
] as const

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <div className="container mx-auto max-w-5xl px-4 py-16">
        {/* Hero */}
        <div className="mb-16 space-y-4 text-center">
          <div className="mb-6 flex items-center justify-center gap-3">
            <div className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground text-xl font-bold shadow-md">
              SV
            </div>
            {isDemoMode && (
              <Badge variant="warning" className="text-xs">Demo Mode</Badge>
            )}
          </div>
          <h1 className="text-5xl font-bold tracking-tight">
            SmartClass Vision
          </h1>
          <p className="mx-auto max-w-2xl text-balance text-lg text-muted-foreground">
            A complete AI-powered classroom platform for schools — bridging
            administrators, teachers, and parents with real-time insights.
          </p>
          {isDemoMode && (
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Running with demo data. Configure{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-xs">VITE_SUPABASE_URL</code>{" "}
              to connect your database.
            </p>
          )}
        </div>

        {/* Portal cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {portals.map(({ to, icon: Icon, title, description, color, badge }) => (
            <Link key={to} to={to}>
              <Card className="group h-full cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="flex h-full flex-col gap-4 p-6">
                  <div className="flex items-start justify-between">
                    <div className={`grid size-10 place-items-center rounded-lg ${color} text-white shadow-sm`}>
                      <Icon className="size-5" />
                    </div>
                    <Badge variant="secondary">{badge}</Badge>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <h2 className="font-semibold">{title}</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-primary">
                    Open portal
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Stack */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-2">
          {["React 19", "TypeScript", "Vite", "TanStack Router", "TailwindCSS v4", "ShadCN UI", "Supabase", "React Query"].map((s) => (
            <span key={s} className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              {s}
            </span>
          ))}
        </div>

        {/* Footer links */}
        <div className="mt-8 flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <Link to="/about" className="hover:text-foreground hover:underline">
            About
          </Link>
          <span>·</span>
          <a
            href="https://github.com/sarvarurdushev/smart-class-vision"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground hover:underline"
          >
            GitHub
          </a>
          <span>·</span>
          <span className="flex items-center gap-1">
            <GraduationCap className="size-3.5" />
            Al-Farabi Academy
          </span>
        </div>
      </div>
    </div>
  )
}
