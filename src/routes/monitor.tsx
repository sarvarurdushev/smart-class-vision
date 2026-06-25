import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router"
import { Camera, BarChart3, ChevronLeft, Cpu } from "lucide-react"
import { cn } from "@/lib/utils"
import { isDemoMode } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute("/monitor")({
  component: MonitorLayout,
})

const navItems = [
  { to: "/monitor" as const, label: "Live Feed", icon: Camera, exact: true },
  { to: "/monitor/dashboard" as const, label: "Analytics Dashboard", icon: BarChart3, exact: false },
]

function MonitorLayout() {
  const { location } = useRouterState()
  const path = location.pathname

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-60 flex-none border-r bg-card flex flex-col">
        <div className="p-5 border-b">
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="h-5 w-5 text-primary" />
            <span className="font-semibold text-sm">AI Monitor</span>
          </div>
          {isDemoMode && <Badge variant="secondary" className="text-xs">Demo</Badge>}
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? (path === "/monitor" || path === "/monitor/") : path.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t">
          <Link to="/" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-md hover:bg-accent">
            <ChevronLeft className="h-3.5 w-3.5" />
            Back to Portal
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
