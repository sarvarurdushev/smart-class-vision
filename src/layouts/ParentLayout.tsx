import { Outlet } from "react-router-dom"
import { useAuth } from "@/lib/auth"
import { isDemoMode } from "@/lib/supabase"
import { ParentLogin } from "@/components/parent/ParentLogin"
import { GraduationCap } from "lucide-react"

export default function ParentLayout() {
  const { user, demoParentId, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground text-sm animate-pulse flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Loading…
        </div>
      </div>
    )
  }

  const isAuthenticated = isDemoMode ? !!demoParentId : !!user

  if (!isAuthenticated) {
    return <ParentLogin />
  }

  return <Outlet />
}
