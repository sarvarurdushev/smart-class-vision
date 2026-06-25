import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router"
import {
  LayoutDashboard, GitBranch, School, Users, GraduationCap,
  Heart, ChevronLeft, Shield,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
})

const navItems = [
  { to: "/admin" as const, label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/branches" as const, label: "Branches", icon: GitBranch, exact: false },
  { to: "/admin/classrooms" as const, label: "Classrooms", icon: School, exact: false },
  { to: "/admin/teachers" as const, label: "Teachers", icon: Users, exact: false },
  { to: "/admin/students" as const, label: "Students", icon: GraduationCap, exact: false },
  { to: "/admin/parents" as const, label: "Parent Links", icon: Heart, exact: false },
]

function AdminLayout() {
  const { location } = useRouterState()
  const path = location.pathname

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="flex w-56 flex-col border-r bg-sidebar shrink-0">
        <div className="flex h-14 items-center gap-2.5 px-4 border-b">
          <div className="grid size-7 shrink-0 place-items-center rounded-md bg-violet-600 text-white">
            <Shield className="size-4" />
          </div>
          <span className="font-semibold text-sm truncate">Admin Dashboard</span>
        </div>

        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-0.5 px-2">
            {navItems.map(({ to, label, icon: Icon, exact }) => {
              const active = exact ? path === "/admin" || path === "/admin/" : path.startsWith(to as string)
              return (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {label}
                </Link>
              )
            })}
          </nav>
        </ScrollArea>

        <div className="p-2 border-t">
          <Separator className="mb-2" />
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
          >
            <ChevronLeft className="size-3.5" />
            Back to portal
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
